/**
 * Visual-enrichment audit: for every mapped WAEC lesson, does it already carry a diagram,
 * graph or interactive, and does its topic clearly depend on one?
 *
 * Usage: node scripts/audit-visuals.mjs   → reports/visual-audit.md + .json
 */
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import path from "node:path";
import { WAEC_MATHS } from "./waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "./waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "./waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "./waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "./waec-chemistry-syllabus.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const MAPS = { mathematics: WAEC_MATHS, english: WAEC_ENGLISH, biology: WAEC_BIOLOGY, physics: WAEC_PHYSICS, chemistry: WAEC_CHEMISTRY };

function loadLessons() {
  const lessons = new Map();
  for (const file of readdirSync(path.join(ROOT, "scripts")).filter((f) => /^seed-waec-.*\.mjs$/.test(f)).sort()) {
    const source = readFileSync(path.join(ROOT, "scripts", file), "utf8")
      .replace(/^import .*$/gm, "")
      .split(/\n(?:if \(process\.env\.SEED_TARGET|const line = readFileSync|const url = |const c = new pg)/)[0];
    try {
      const fn = new Function(`${source}\nreturn typeof LESSONS === "undefined" ? [] : LESSONS;`);
      for (const lesson of fn()) lessons.set(lesson.slug, lesson);
    } catch { /* ignored — the database remains the source of truth for staging */ }
  }
  return lessons;
}

const labSlugs = new Set([...readFileSync(path.join(ROOT, "app/components/lesson-experience.tsx"), "utf8").matchAll(/^\s{2}"([a-z0-9-]+)": \{ heading:/gm)].map((m) => m[1]));

function visualCount(lesson) {
  const blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
  let n = 0;
  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;
    if (block.type === "figure" || block.type === "demo") n += 1;
    if (block.figure || block.figureSvg || block.svg || block.interactive) n += 1;
  }
  if (blockHasIndices(lesson)) n += 1;
  if (labSlugs.has(lesson.slug)) n += 1;
  return n;
}
function blockHasIndices(lesson) {
  return lesson.slug === "laws-of-indices" || lesson.slug === "biology-cell-structure";
}

const KEYWORDS = {
  mathematics: ["graph", "geometry", "circle", "angle", "trigonometry", "vector", "transformation", "locus", "construction", "histogram", "ogive", "cumulative", "scatter", "pie chart", "probability", "function", "inequalit", "bearing", "polygon", "sketch", "curve", "gradient", "area", "volume", "similar", "congruen"],
  physics: ["wave", "motion", "force", "circuit", "electric", "magnet", "lens", "mirror", "refraction", "ray", "pressure", "machine", "moment", "projectile", "gas", "atomic", "radioactiv", "electromagnetic", "field", "potential", "capacitor", "graph", "energy", "momentum", "resistance", "machine", "density", "heat"],
  biology: ["cell", "digest", "circulat", "respirat", "excret", "reproduc", "genetic", "ecolog", "food chain", "neuron", "eye", "ear", "flower", "mitosis", "meiosis", "osmosis", "diffusion", "transp", "photosynth", "nervous", "hormone", "skeleton", "blood", "heart", "kidney", "leaf", "root", "seed", "germination"],
  chemistry: ["structure", "bonding", "periodic", "gas", "solution", "titration", "electrolysis", "organic", "polymer", "energetic", "equilibrium", "apparatus", "separat", "distill", "chromatograph", "mole", "reaction", "electrode", "cell", "salt", "acid", "redox", "isomer", "crack"],
  english: ["reading", "comprehension", "summary", "letter", "essay", "vowel", "consonant", "stress", "intonation"],
};

const lessons = loadLessons();
const { previewLessons } = await import("../app/lib/preview-library.mjs");
for (const row of previewLessons) if (!lessons.has(row.slug)) lessons.set(row.slug, { ...row.content, slug: row.slug });
const rows = [];
for (const [subject, map] of Object.entries(MAPS)) {
  const slugs = [...new Set(map.flatMap((section) => section.items.map((item) => item.slug)).filter(Boolean))];
  for (const slug of slugs) {
    const lesson = lessons.get(slug);
    if (!lesson) {
      rows.push({ subject, slug, title: "(not in seed scripts — database only)", visuals: null, visualTopic: false, text: "" });
      continue;
    }
    const blocks = Array.isArray(lesson.blocks) ? lesson.blocks : [];
    const headings = blocks.filter((b) => b?.type === "section").map((b) => b.heading ?? "").join(" ");
    const text = `${lesson.title ?? ""} ${headings}`.toLowerCase();
    const visualTopic = (KEYWORDS[subject] ?? []).some((k) => text.includes(k));
    rows.push({ subject, slug, title: lesson.title ?? slug, visuals: visualCount(lesson), visualTopic, text });
  }
}

const summary = {};
for (const subject of Object.keys(MAPS)) {
  const list = rows.filter((r) => r.subject === subject);
  const known = list.filter((r) => r.visuals !== null);
  const withVisual = known.filter((r) => r.visuals > 0);
  const opportunity = known.filter((r) => r.visuals === 0 && r.visualTopic);
  summary[subject] = {
    lessons: list.length, withVisual: withVisual.length, withoutVisual: known.length - withVisual.length,
    visualOpportunities: opportunity.length,
    topOpportunities: opportunity.slice(0, 12).map((r) => ({ slug: r.slug, title: r.title })),
  };
}

const md = ["# Visual enrichment audit — 143 mapped WAEC lessons", "",
  "Generated by `node scripts/audit-visuals.mjs`. A lesson is counted as having a visual if any",
  "block is a figure or interactive demo, or the lesson renders the cell/indices explorer.", "",
  "| Subject | Mapped lessons | Have a visual | No visual | Visual-topic gaps |", "|---|---|---|---|---|"];
for (const [subject, s] of Object.entries(summary)) md.push(`| ${subject[0].toUpperCase() + subject.slice(1)} | ${s.lessons} | ${s.withVisual} | ${s.withoutVisual} | ${s.visualOpportunities} |`);
md.push("", "## Priority gaps (a visual would materially improve comprehension)", "");
for (const [subject, s] of Object.entries(summary)) {
  md.push(`### ${subject[0].toUpperCase() + subject.slice(1)} — ${s.visualOpportunities} candidates`, "");
  for (const item of s.topOpportunities) md.push(`- \`${item.slug}\` — ${item.title}`);
  md.push("");
}
md.push("## Ranking logic", "",
  "Keyword match on lesson title and section headings against subject-specific visual concepts (graphs,",
  "circuits, ray diagrams, cells, organs, apparatus, molecular structures, geometric figures). It is a",
  "reading aid for commissioning new diagrams, not a claim that every listed lesson needs one.", "",
  "Implementation order used for this sprint: Biology (Punnett square), Physics (lever/moments balance),",
  "Chemistry (pH scale), Mathematics (unit circle). Each component is a reusable React component loaded",
  "as a separate chunk only on the lesson that uses it.");

mkdirSync(path.join(ROOT, "reports"), { recursive: true });
writeFileSync(path.join(ROOT, "reports/visual-audit.md"), md.join("\n") + "\n");
writeFileSync(path.join(ROOT, "reports/visual-audit.json"), JSON.stringify({ summary, rows }, null, 2));
console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, { lessons: v.lessons, withVisual: v.withVisual, gaps: v.visualOpportunities }])), null, 2));
