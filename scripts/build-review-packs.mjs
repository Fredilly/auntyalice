/**
 * Builds the five teacher-friendly academic review packs (A4 PDFs) for the WAEC pilot.
 *
 * Content comes from the development database when reachable (the exact revisions that were
 * staged), falling back to the seed scripts plus the preview library for laws-of-indices.
 * Each pack: cover page, how to review, syllabus map, every lesson in full (objectives,
 * teaching text, worked examples/model, common mistakes, practice with answers and
 * explanations), a per-lesson decision row and a subject sign-off page.
 *
 *   DATABASE_URL=<dev> node scripts/build-review-packs.mjs
 */
import { readFileSync, readdirSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import pg from "pg";
import { WAEC_MATHS } from "./waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "./waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "./waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "./waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "./waec-chemistry-syllabus.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "reports/review-packs");
const CHROME = process.env.CHROME_PATH || path.join(process.env.HOME, ".hermes/tools/chromium-1248/chrome-linux64/chrome");
const LIB = path.join(process.env.HOME, "opt/chromelibs/usr/lib/x86_64-linux-gnu");
mkdirSync(OUT, { recursive: true });

const MAPS = {
  mathematics: { label: "Mathematics", map: WAEC_MATHS, code: "MTH" },
  english: { label: "English Language", map: WAEC_ENGLISH, code: "ENG" },
  biology: { label: "Biology", map: WAEC_BIOLOGY, code: "BIO" },
  physics: { label: "Physics", map: WAEC_PHYSICS, code: "PHY" },
  chemistry: { label: "Chemistry", map: WAEC_CHEMISTRY, code: "CHM" },
};

function extractLessonsFromSeeds() {
  const out = new Map();
  for (const file of readdirSync(path.join(ROOT, "scripts")).filter((f) => /^seed-waec-.*\.mjs$/.test(f)).sort()) {
    const source = readFileSync(path.join(ROOT, "scripts", file), "utf8")
      .replace(/^import .*$/gm, "")
      .split(/\n(?:if \(process\.env\.SEED_TARGET|const line = readFileSync|const url = |const c = new pg)/)[0];
    try {
      const fn = new Function(`${source}\nreturn typeof LESSONS === "undefined" ? [] : LESSONS;`);
      for (const lesson of fn()) out.set(lesson.slug, lesson);
    } catch { /* a seed that cannot be evaluated is skipped here; the DB is the primary source */ }
  }
  return out;
}

const lessons = new Map();

// Primary source: development database (latest revision for each mapped slug).
if (process.env.DATABASE_URL) {
  try {
    const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: true } });
    await client.connect();
    const rows = (await client.query(`
      select l.slug, r.content
      from academy.lessons l
      join lateral (select content from academy.revisions where lesson_id=l.id order by version desc limit 1) r on true
    `)).rows;
    for (const row of rows) lessons.set(row.slug, { ...row.content, slug: row.slug });
    await client.end();
    console.log(`loaded ${lessons.size} lessons from the database`);
  } catch (error) {
    console.warn(`database unavailable (${error.message}); falling back to seeds`);
  }
}
if (lessons.size === 0) {
  for (const [slug, lesson] of extractLessonsFromSeeds()) lessons.set(slug, lesson);
  const { previewLessons } = await import("../app/lib/preview-library.mjs");
  for (const row of previewLessons) if (!lessons.has(row.slug)) lessons.set(row.slug, { ...row.content, slug: row.slug });
  console.log(`loaded ${lessons.size} lessons from seeds + preview library`);
}

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Small TeX → human-readable text conversion for print. */
function tex(text) {
  let s = String(text ?? "");
  s = s.replace(/\$\$?([^$]+?)\$\$?/g, (_, m) => m);
  for (let i = 0; i < 4; i++) {
    s = s.replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, a, b) => `${a}/${b}`);
    s = s.replace(/\\sqrt\{([^{}]*)\}/g, (_, a) => `√(${a})`);
  }
  s = s.replace(/\\text(?:rm|bf|it)?\{([^{}]*)\}/g, "$1");
  const cmds = {
    times: "×", div: "÷", cdot: "·", pm: "±", mp: "∓", le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠",
    approx: "≈", to: "→", rightarrow: "→", Rightarrow: "⇒", leftarrow: "←", leftrightarrow: "⇌",
    Delta: "Δ", delta: "δ", degree: "°", pi: "π", theta: "θ", alpha: "α", beta: "β", lambda: "λ", mu: "μ",
    rho: "ρ", omega: "ω", Omega: "Ω", Sigma: "Σ", sigma: "σ", phi: "φ", epsilon: "ε", circ: "°",
    quad: " ", qquad: "   ", ",": " ", ";": " ", "!": "", sin: "sin", cos: "cos", tan: "tan", log: "log", ln: "ln",
    infty: "∞", angle: "∠", triangle: "△", equiv: "≡", cdots: "⋯", ldots: "…", left: "", right: "",
  };
  s = s.replace(/\\([a-zA-Z]+|[,;!])/g, (full, name) => (Object.hasOwn(cmds, name) ? cmds[name] : name.length <= 3 ? name : ""));
  s = s.replace(/\^{?([^{}]+?)}?/g, (_, a) => `^${a}`).replace(/_{?([^{}]+?)}?/g, (_, a) => `_${a}`);
  s = s.replace(/[{}]/g, "").replace(/\\/g, "");
  return s;
}

/** TeX → HTML with sup/sub for print. */
function rich(text) {
  let s = esc(tex(text));
  s = s.replace(/\^([A-Za-z0-9+\-°()]+)/g, "<sup>$1</sup>").replace(/_([A-Za-z0-9+]+)/g, "<sub>$1</sub>");
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
  return s;
}

function questionsHtml(questions) {
  return (questions ?? []).map((q, i) => `
    <div class="q">
      <p class="q-prompt"><strong>Q${i + 1}.</strong> ${rich(q.prompt)}</p>
      <ol class="q-opts" type="A">${(q.options ?? []).map((o, oi) => `<li class="${oi === q.answer ? "correct" : ""}">${rich(o)}${oi === q.answer ? ' <span class="tick">✓ correct</span>' : ""}</li>`).join("")}</ol>
      <p class="q-exp"><strong>Why:</strong> ${rich(q.explanation)}</p>
    </div>`).join("");
}

function blocksHtml(blocks) {
  const out = [];
  for (const block of blocks ?? []) {
    if (block.type === "objectives") {
      out.push(`<h3>What the student can do afterwards</h3><ul class="objectives">${block.items.map((i) => `<li>${rich(i)}</li>`).join("")}</ul>`);
    } else if (block.type === "section") {
      out.push(`<h3>${rich(block.heading)}</h3>${(block.paras ?? []).map((p) => `<p>${rich(p)}</p>`).join("")}
        ${block.math ? `<p class="math">${rich(block.math)}</p>` : ""}${block.note ? `<p class="note">${rich(block.note)}</p>` : ""}`);
    } else if (block.type === "figure") {
      out.push(`<div class="figure"><p class="cap"><em>Diagram:</em> ${rich(block.caption ?? block.ariaLabel ?? "figure")}</p></div>`);
    } else if (block.type === "worked") {
      out.push(`<div class="worked"><h3>Worked example — ${rich(block.title)}</h3><ol>${block.steps.map((s) => `<li>${s.text ? rich(s.text) : ""}${s.math ? ` <span class="math">${rich(s.math)}</span>` : ""}</li>`).join("")}</ol>
        <p><strong>Answer:</strong> ${rich(block.answer ?? "")}</p></div>`);
    } else if (block.type === "mistakes") {
      out.push(`<h3>Common mistakes</h3><table class="mistakes"><thead><tr><th>The mistake</th><th>Why it is wrong</th><th>Do this instead</th></tr></thead><tbody>${block.items.map((m) => `<tr><td>${rich(m.wrong)}</td><td>${rich(m.why)}</td><td>${rich(m.right)}</td></tr>`).join("")}</tbody></table>`);
    } else if (block.type === "essay") {
      out.push(`<div class="worked"><h3>Model response — ${rich(block.title)}</h3><p class="prompt"><strong>Task:</strong> ${rich(block.prompt)}${block.wordCount ? ` (about ${block.wordCount} words)` : ""}</p>
        ${(block.paragraphs ?? []).map((p) => `<p>${rich(p.text)}</p>${p.note ? `<p class="note"><em>Why it works:</em> ${rich(p.note)}</p>` : ""}`).join("")}</div>`);
    } else if (block.type === "rubric") {
      out.push(`<h3>Marking rubric</h3><table class="rubric"><thead><tr><th>Criterion</th><th>Weight</th><th>Weak</th><th>Strong</th></tr></thead><tbody>${(block.criteria ?? []).map((c) => `<tr><td><strong>${rich(c.name)}</strong><br>${rich(c.looks)}</td><td>${rich(c.weight)}</td><td>${rich(c.weak)}</td><td>${rich(c.strong)}</td></tr>`).join("")}</tbody></table>`);
    } else if (block.type === "assignment") {
      out.push(`<h3>Assignment</h3><p>${rich(block.task)}</p><ul>${(block.guidance ?? []).map((g) => `<li>${rich(g)}</li>`).join("")}</ul>
        ${(block.model ?? []).map((m) => `<p><strong>${rich(m.heading)}:</strong> ${rich(m.text)}</p>`).join("")}`);
    } else if (block.type === "practice") {
      out.push(`<h3>Practice questions, answers and explanations</h3>${questionsHtml(block.questions)}`);
    }
  }
  return out.join("\n");
}

const CSS = `
  @page { size: A4; margin: 16mm 14mm 18mm 14mm; }
  * { box-sizing: border-box; }
  body { font-family: "DejaVu Sans", Arial, sans-serif; color: #142023; font-size: 10.5pt; line-height: 1.5; margin: 0; }
  h1 { font-size: 22pt; margin: 0 0 4pt; } h2 { font-size: 15pt; color: #0B5D52; margin: 18pt 0 6pt; page-break-after: avoid; }
  h3 { font-size: 11.5pt; margin: 12pt 0 4pt; page-break-after: avoid; } p { margin: 0 0 6pt; }
  .cover { padding-top: 22mm; } .kicker { text-transform: uppercase; letter-spacing: .08em; color: #0B5D52; font-weight: 700; font-size: 9.5pt; }
  .sub { color: #4a5a60; font-size: 11pt; } .rule { height: 3px; background: #F26B3A; margin: 10pt 0 16pt; width: 60mm; }
  .box { border: 1px solid #cfdadd; border-radius: 6px; padding: 10pt 12pt; margin: 10pt 0; background: #f8fbfa; page-break-inside: avoid; }
  .lesson { page-break-before: always; } .lesson-head { border-bottom: 2px solid #0B5D52; padding-bottom: 6pt; margin-bottom: 8pt; }
  .lesson-head .slug { color: #5b6b70; font-size: 9pt; } .lesson-head .links { font-size: 8.5pt; color: #5b6b70; }
  table { width: 100%; border-collapse: collapse; font-size: 9pt; margin: 6pt 0 10pt; }
  th, td { border: 1px solid #cfdadd; padding: 4pt 6pt; text-align: left; vertical-align: top; }
  th { background: #eef5f4; }
  .math { font-family: "DejaVu Sans Mono", monospace; background: #f4f7f8; padding: 3pt 6pt; border-radius: 4px; display: inline-block; }
  .note { color: #4a5a60; font-style: italic; } .worked { border-left: 3px solid #F26B3A; padding-left: 10pt; margin: 8pt 0; page-break-inside: avoid; }
  .q { margin: 8pt 0 10pt; page-break-inside: avoid; } .q-opts { margin: 3pt 0 3pt 16pt; padding: 0; } .q-opts li { margin-bottom: 2pt; }
  .q-opts li.correct { font-weight: 700; color: #0B5D52; } .tick { font-weight: 700; }
  .q-exp { color: #31454b; } .figure { border: 1px dashed #9fb3b8; padding: 6pt 8pt; border-radius: 4pt; page-break-inside: avoid; }
  .review-row { border: 1px solid #0B5D52; border-radius: 6px; padding: 8pt 10pt; margin: 14pt 0 0; page-break-inside: avoid; background: #f7fbfa; }
  .review-row label { margin-right: 14pt; font-weight: 600; } .line { border-bottom: 1px solid #7b8f94; display: inline-block; min-width: 45mm; }
  .small { font-size: 9pt; color: #4a5a60; } .pagebreak { page-break-before: always; }
  ul.objectives { margin: 0 0 8pt 16pt; padding: 0; } li { margin-bottom: 3pt; }
`;

const SECTION_TIP = "Tick one box per lesson. Use the notes line for corrections (quote the passage or question number). Questions are reproduced with the correct option marked in bold and a short explanation.";

let totals = [];
for (const [subject, meta] of Object.entries(MAPS)) {
  const entries = meta.map.flatMap((section) => section.items.map((item) => ({ ...item, section: section.section })));
  const slugs = [...new Set(entries.map((e) => e.slug).filter(Boolean))];
  const subjectLessons = slugs.map((slug) => ({ slug, lesson: lessons.get(slug) })).filter((x) => x.lesson);
  const missing = slugs.filter((slug) => !lessons.has(slug));
  const html = [];
  html.push(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(meta.label)} — WAEC academic review pack</title><style>${CSS}</style></head><body>`);
  html.push(`<section class="cover">
    <p class="kicker">Alice Academy · WAEC pilot · Academic review pack</p>
    <h1>${esc(meta.label)}</h1>
    <div class="rule"></div>
    <p class="sub">${entries.length} syllabus objectives · ${subjectLessons.length} lessons · pack reference ${meta.code}-2026-12</p>
    <div class="box">
      <p><strong>What this pack is.</strong> Every lesson mapped to the WAEC ${esc(meta.label)} syllabus, printed in full with its objectives, teaching text, worked examples, common mistakes, and practice questions with the correct answer and explanation marked.</p>
      <p><strong>What we ask you to do.</strong> Read each lesson and confirm, for that lesson: the content is accurate; the answers and explanations are correct; nothing needs a rights clearance; the material is safe for students; and a student can read and use it. Then tick Approve or mark corrections. Page ${subjectLessons.length + 2} has the sign-off sheet.</p>
      <p><strong>How decisions reach the platform.</strong> Approved lessons are published on Alice Academy at auntyalice.school by the school's reviewer account, so students only see content a teacher has signed off. You do not need the platform to review: return this pack with your ticks and signature.</p>
    </div>
    <div class="box">
      <p><strong>Contents</strong></p>
      <ol>
        <li>Syllabus map: objective → lesson</li>
        <li>Lesson-by-lesson review (${subjectLessons.length} lessons)</li>
        <li>Sign-off sheet</li>
      </ol>
      <p class="small">${SECTION_TIP}</p>
    </div>
    <p class="small">Note on notation: mathematical expressions are printed in plain text form (for example x^2 for x squared, a/b for a fraction). The live lessons render the same expressions as proper mathematics. Review the printed text for mathematical accuracy.</p>
  </section>`);

  html.push(`<section class="lesson"><h2>Syllabus map</h2><p class="small">Each objective is matched to the lesson that teaches it. If a mapping is wrong, note it on the lesson.</p>
    <table><thead><tr><th style="width:34%">Section</th><th>Objective</th><th style="width:30%">Lesson</th></tr></thead><tbody>`);
  for (const entry of entries) {
    const lesson = entry.slug ? lessons.get(entry.slug) : null;
    html.push(`<tr><td>${esc(entry.section)}</td><td>${esc(entry.item)}</td><td>${lesson ? esc(lesson.title ?? entry.slug) : `<em>no lesson (${esc(entry.slug ?? "unmapped")})</em>`}</td></tr>`);
  }
  html.push(`</tbody></table>${missing.length ? `<p><strong>Lessons not found:</strong> ${esc(missing.join(", "))}</p>` : ""}</section>`);

  let n = 0;
  for (const { slug, lesson } of subjectLessons) {
    n += 1;
    html.push(`<section class="lesson"><div class="lesson-head"><p class="kicker">Lesson ${n} of ${subjectLessons.length} · ${esc(meta.label)}</p>
      <h2 style="margin-top:2pt">${esc(lesson.title ?? slug)}</h2>
      <p class="slug">${esc(slug)}</p>
      <p class="links">Live lesson: https://auntyalice.school/learn/lesson/${esc(slug)}</p></div>
      ${blocksHtml(lesson.blocks)}
      <div class="review-row">
        <p><strong>Reviewer decision — Lesson ${n} (${esc(lesson.title ?? slug)}):</strong>
          <label>☐ Approve</label> <label>☐ Approve with corrections</label> <label>☐ Do not publish</label></p>
        <p><strong>Notes / corrections:</strong> <span class="line" style="min-width:150mm"></span></p>
      </div></section>`);
  }

  html.push(`<section class="lesson"><h2>${esc(meta.label)} — subject sign-off</h2>
    <p>I have reviewed the ${subjectLessons.length} lessons in this pack against the WAEC ${esc(meta.label)} syllabus.</p>
    <table><tbody>
      <tr><th style="width:40%">Subject teacher (name)</th><td>&nbsp;</td></tr>
      <tr><th>School / qualification</th><td>&nbsp;</td></tr>
      <tr><th>Date reviewed</th><td>&nbsp;</td></tr>
      <tr><th>Lessons approved</th><td>☐ All ${subjectLessons.length} &nbsp;&nbsp; ☐ Only those marked Approve on the lesson pages</td></tr>
      <tr><th>Lessons needing corrections</th><td>&nbsp;</td></tr>
      <tr><th>Signature</th><td>&nbsp;</td></tr>
    </tbody></table>
    <div class="box"><p><strong>Return this pack to:</strong> the Alice Academy content team. Corrections will be made and the affected lessons returned for a second review before publication. Approved lessons may be published while corrections are pending, with the corrected lessons held back until re-approved.</p></div>
    <p class="small">Pack reference ${meta.code}-2026-12 · generated ${new Date().toISOString().slice(0, 10)}</p>
  </section>`);
  html.push("</body></html>");

  const htmlPath = path.join(OUT, `${subject}-review-pack.html`);
  const pdfPath = path.join(OUT, `${subject}-review-pack.pdf`);
  writeFileSync(htmlPath, html.join("\n"));
  const result = spawnSync(CHROME, [
    "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
    "--no-pdf-header-footer", `--print-to-pdf=${pdfPath}`, `file://${htmlPath}`,
  ], { env: { ...process.env, LD_LIBRARY_PATH: LIB }, encoding: "utf8" });
  if (result.status !== 0 || !existsSync(pdfPath)) {
    console.error(`PDF failed for ${subject}:`, result.stderr?.slice(0, 300));
    process.exitCode = 1;
  } else {
    console.log(`${subject}: ${subjectLessons.length} lessons -> ${pdfPath}`);
  }
  totals.push({ subject, objectives: entries.length, lessons: subjectLessons.length, missing: missing.length, pdf: `reports/review-packs/${subject}-review-pack.pdf` });
}
writeFileSync(path.join(OUT, "index.json"), JSON.stringify({ generatedAt: new Date().toISOString(), subjects: totals }, null, 2));
console.log(JSON.stringify(totals));
