/**
 * Academic quality audit for the 143 mapped WAEC lessons.
 *
 * Deterministic checks only — a teacher makes the academic judgement. Each lesson is
 * classified as:
 *   incomplete            missing a teaching element (no objectives, no practice/assignment…)
 *   requires-corrections  structurally complete but flagged (thin, skewed keys, unsupported TeX…)
 *   ready-for-teacher-review  passes every automated check and can go to a teacher
 *
 * Usage: node scripts/audit-academic.mjs  → reports/academic-audit.md + .json
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { WAEC_MATHS } from "./waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "./waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "./waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "./waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "./waec-chemistry-syllabus.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const MAPS = { mathematics: WAEC_MATHS, english: WAEC_ENGLISH, biology: WAEC_BIOLOGY, physics: WAEC_PHYSICS, chemistry: WAEC_CHEMISTRY };

function loadLessons() {
  const out = new Map();
  for (const file of readdirSync(path.join(ROOT, "scripts")).filter((f) => /^seed-waec-.*\.mjs$/.test(f)).sort()) {
    const source = readFileSync(path.join(ROOT, "scripts", file), "utf8")
      .replace(/^import .*$/gm, "")
      .split(/\n(?:if \(process\.env\.SEED_TARGET|const line = readFileSync|const url = |const c = new pg)/)[0];
    try {
      const fn = new Function(`${source}\nreturn typeof LESSONS === "undefined" ? [] : LESSONS;`);
      for (const l of fn()) out.set(l.slug, l);
    } catch { /* skipped; audit reports missing below */ }
  }
  return out;
}

const mathsSource = readFileSync(path.join(ROOT, "app/components/math.tsx"), "utf8");
const lessonExpSource = readFileSync(path.join(ROOT, "app/components/lesson-experience.tsx"), "utf8");
const labSlugs = new Set([...lessonExpSource.matchAll(/^\s{2}"([a-z0-9-]+)": \{ heading:/gm)].map((m) => m[1]));
const symbolSet = new Set([...mathsSource.matchAll(/([A-Za-z%]+):\s*"(?:\\u|[a-z]+")/g)].map((m) => m[1]));
const structural = new Set([...((mathsSource.match(/const STRUCTURAL = new Set\(\[([^\]]+)\]\)/) || [])[1] || "").matchAll(/"([a-zA-Z]+)"/g)].map((m) => m[1]));

const VISUAL_KEYWORDS = {
  mathematics: ["graph", "geometry", "circle", "angle", "trigonometry", "vector", "transformation", "locus", "histogram", "ogive", "cumulative", "pie chart", "function", "inequalit", "bearing", "volume"],
  physics: ["wave", "motion", "force", "circuit", "reflection", "refraction", "lens", "mirror", "pressure", "moment", "projectile", "gas", "atomic", "radioactiv", "field", "graph"],
  biology: ["cell", "digest", "circulat", "respirat", "excret", "reproduc", "genetic", "ecolog", "food chain", "nervous", "hormone", "heart", "kidney", "leaf"],
  chemistry: ["structure", "bonding", "periodic", "gas", "solution", "titration", "electrolysis", "organic", "polymer", "energetic", "equilibrium", "apparatus", "separat", "electron"],
  english: [],
};

function strings(v, out = []) {
  if (typeof v === "string") out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === "object") Object.values(v).forEach((x) => strings(x, out));
  return out;
}

function reviewFlags(lesson, subject) {
  const hasLab = labSlugs.has(lesson.slug);
  const issues = [];
  const blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
  const add = (code, type, msg) => issues.push({ code, type, msg });
  const objectives = blocks.find((b) => b.type === "objectives");
  const sections = blocks.filter((b) => b.type === "section");
  const worked = blocks.filter((b) => b.type === "worked");
  const essay = blocks.find((b) => b.type === "essay");
  const assignment = blocks.find((b) => b.type === "assignment");
  const mistakes = blocks.find((b) => b.type === "mistakes");
  const practice = blocks.find((b) => b.type === "practice");
  const questions = practice?.questions ?? [];

  if (!objectives || (objectives.items?.length ?? 0) < 2) add("objectives", "incomplete", "Fewer than two learning objectives");
  if (sections.length < 1) add("sections", "incomplete", "No teaching section");
  if (worked.length < 1 && !essay) add("worked", "incomplete", "No worked example or model response");
  if (!mistakes || (mistakes.items?.length ?? 0) < 2) add("mistakes", "incomplete", "Fewer than two common mistakes");
  if (questions.length !== 5 && !(assignment && questions.length === 0)) add("practice-count", "incomplete", `${questions.length} practice questions (expected 5)`);

  const words = strings(blocks.filter((b) => b.type !== "practice")).join(" ").split(/\s+/).filter(Boolean).length;
  if (words < 180) add("thin", "corrections", `Only ${words} words of teaching prose`);

  const answerCounts = [0, 0, 0, 0];
  for (const [i, q] of questions.entries()) {
    if (!Array.isArray(q.options) || q.options.length < 3) add("options", "corrections", `Q${i + 1} has fewer than three options`);
    if (new Set((q.options ?? []).map((o) => String(o).trim())).size !== (q.options ?? []).length) add("options", "corrections", `Q${i + 1} repeats an option`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) add("answer-key", "incomplete", `Q${i + 1} answer index invalid`);
    else answerCounts[q.answer] += 1;
    if (!(q.explanation ?? "").trim() || (q.explanation ?? "").trim().length < 12) add("explanation", "corrections", `Q${i + 1} explanation missing or too short`);
    if (!(q.prompt ?? "").trim() || (q.prompt ?? "").trim().length < 8) add("prompt", "corrections", `Q${i + 1} prompt too short`);
  }
  if (questions.length && Math.max(...answerCounts) / questions.length > 0.6) add("answer-spread", "corrections", "More than 60% of correct answers share one position");

  const text = strings([lesson.blocks, lesson.notes].filter(Boolean)).join("\n");
  const commands = new Set([...text.matchAll(/\\{2}([a-zA-Z]+)/g)].map((m) => m[1]));
  const unsupported = [...commands].filter((c) => !symbolSet.has(c) && !structural.has(c));
  if (unsupported.length) add("math-syntax", "corrections", `Unsupported maths commands: ${unsupported.join(", ")}`);

  const hasVisual = hasLab || blocks.some((b) => b && (b.type === "figure" || b.type === "demo" || b.figure || b.svg));
  const headingText = `${lesson.title ?? ""} ${sections.map((s) => s.heading ?? "").join(" ")}`.toLowerCase();
  if (!hasVisual && (VISUAL_KEYWORDS[subject] ?? []).some((k) => headingText.includes(k))) add("missing-visual", "corrections", "Visual topic with no diagram or interactive");

  const longestPara = Math.max(0, ...sections.flatMap((sec) => (sec.paras ?? []).map((t) => String(t).split(/\s+/).filter(Boolean).length)));
  if (longestPara > 140) add("dense-paragraph", "corrections", `A paragraph runs to ${longestPara} words`);
  return { issues, words, questions: questions.length, hasVisual };
}

const lessons = loadLessons();
const { previewLessons } = await import("../app/lib/preview-library.mjs");
for (const row of previewLessons) if (!lessons.has(row.slug)) lessons.set(row.slug, { ...row.content, slug: row.slug });

const rows = [];
for (const [subject, map] of Object.entries(MAPS)) {
  const slugs = [...new Set(map.flatMap((s) => s.items.map((i) => i.slug)).filter(Boolean))];
  for (const slug of slugs) {
    const lesson = lessons.get(slug);
    if (!lesson) {
      rows.push({ subject, slug, title: "(missing)", status: "incomplete", flags: [{ code: "missing", type: "incomplete", msg: "No lesson found for mapped slug" }], words: 0, questions: 0 });
      continue;
    }
    const { issues, words, questions } = reviewFlags(lesson, subject);
    const status = issues.some((i) => i.type === "incomplete") ? "incomplete" : issues.some((i) => i.type === "corrections") ? "requires-corrections" : "ready-for-teacher-review";
    rows.push({ subject, slug, title: lesson.title ?? slug, status, flags: issues, words, questions });
  }
}

const summary = {};
for (const subject of Object.keys(MAPS)) {
  const list = rows.filter((r) => r.subject === subject);
  summary[subject] = {
    total: list.length,
    ready: list.filter((r) => r.status === "ready-for-teacher-review").length,
    corrections: list.filter((r) => r.status === "requires-corrections").length,
    incomplete: list.filter((r) => r.status === "incomplete").length,
  };
}
const flagTotals = {};
for (const r of rows) for (const f of r.flags) flagTotals[f.code] = (flagTotals[f.code] ?? 0) + 1;

const md = ["# Academic audit — 143 mapped WAEC lessons", "",
  `Generated ${new Date().toISOString().slice(0, 10)} by \`node scripts/audit-academic.mjs\`. Automated checks only: a named teacher still makes the academic judgement and records approval in the staff studio.`, "",
  "| Subject | Mapped | Ready for teacher review | Requires corrections | Incomplete |", "|---|---|---|---|---|"];
for (const [subject, s] of Object.entries(summary)) md.push(`| ${subject[0].toUpperCase() + subject.slice(1)} | ${s.total} | ${s.ready} | ${s.corrections} | ${s.incomplete} |`);
md.push("", "## What the checks cover", "",
  "- **Structural completeness:** objectives, a teaching section, worked example or model essay, two common mistakes, five explained practice questions (or model essay + assignment).",
  "- **Answer integrity:** answer index in range, distinct options, explanation present, no answer position above 60%.",
  "- **Maths notation:** every TeX command in the lesson is one the shared renderer supports.",
  "- **Illustrations:** a visual-topic lesson with no diagram/interactive is flagged \`missing-visual\`.",
  "- **Reading load:** a single paragraph over 140 words is flagged \`dense-paragraph\`.", "",
  "## Flag totals", "");
for (const [code, n] of Object.entries(flagTotals).sort((a, b) => b[1] - a[1])) md.push(`- \`${code}\`: ${n}`);
md.push("", "## Lessons requiring corrections or incomplete", "");
for (const r of rows.filter((x) => x.status !== "ready-for-teacher-review")) {
  md.push(`### \`${r.slug}\` — ${r.title} (${r.subject}) — **${r.status}**`, "");
  for (const f of r.flags) md.push(`- ${f.code}: ${f.msg}`);
  md.push("");
}
md.push("## Ready for teacher review (list)", "");
for (const subject of Object.keys(MAPS)) {
  const ready = rows.filter((r) => r.subject === subject && r.status === "ready-for-teacher-review");
  md.push(`### ${subject} — ${ready.length}`, "", ready.map((r) => `\`${r.slug}\``).join(", ") || "None", "");
}

mkdirSync(path.join(ROOT, "reports"), { recursive: true });
writeFileSync(path.join(ROOT, "reports/academic-audit.md"), md.join("\n") + "\n");
writeFileSync(path.join(ROOT, "reports/academic-audit.json"), JSON.stringify({ generatedAt: new Date().toISOString(), summary, flagTotals, rows }, null, 2));
console.log(JSON.stringify(summary, null, 2));
console.log(JSON.stringify(flagTotals));
