/**
 * Builds the printable supervised-pilot kit from APPROVED content only.
 *
 * Source of truth: the published lesson `functions-and-relations` (the only lesson published in
 * production at build time). Never invents participation, results or pupil identities: student
 * sheets use anonymous codes (P01…P15) and carry no names, phone numbers or emails.
 *
 *   node scripts/build-pilot-kit.mjs
 * Outputs HTML + PDF in reports/pilot/ (PDF via the local Chromium; no paid service).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "reports/pilot");
const CHROME = process.env.CHROME_PATH || path.join(process.env.HOME, ".hermes/tools/chromium-1248/chrome-linux64/chrome");
mkdirSync(OUT, { recursive: true });

const source = readFileSync(path.join(ROOT, "scripts/seed-waec-maths-batch11.mjs"), "utf8")
  .replace(/^import .*$/gm, "")
  .split(/\n(?:if \(process\.env\.SEED_TARGET|const line = readFileSync|const url = |const c = new pg)/)[0];
const LESSONS = new Function(`${source}\nreturn LESSONS;`)();
const lesson = LESSONS.find((l) => l.slug === "functions-and-relations");
if (!lesson) throw new Error("published lesson functions-and-relations not found in seed-waec-maths-batch11.mjs");
const questions = lesson.blocks.find((b) => b.type === "practice").questions;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\$/g, "");
const stripTeX = (s) => String(s).replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1/$2").replace(/\\\(|\\\)|\$/g, "").replace(/\\ /g, " ").replace(/[{}]/g, "").replace(/\^/g, "^");

const CSS = `
@page { size: A4; margin: 16mm; }
* { box-sizing: border-box; }
body { font: 11pt/1.45 Arial, Helvetica, sans-serif; color: #14110f; margin: 0; }
h1 { font-size: 20pt; margin: 0 0 4pt; }
h2 { font-size: 13pt; margin: 14pt 0 4pt; }
p { margin: 4pt 0; }
.meta { color: #555; font-size: 9.5pt; }
.box { border: 1px solid #999; border-radius: 4px; padding: 8pt; margin: 8pt 0; }
.q { margin: 10pt 0; page-break-inside: avoid; }
.q .prompt { font-weight: 700; }
.opts { display: grid; grid-template-columns: 1fr 1fr; gap: 4pt 14pt; margin-top: 4pt; }
.opt { display: flex; gap: 6pt; align-items: flex-start; }
.letter { display: inline-block; width: 14pt; height: 14pt; border: 1px solid #333; border-radius: 50%; text-align: center; font-size: 8.5pt; line-height: 13pt; flex: none; }
.line { border-bottom: 1px solid #777; height: 18pt; }
table { width: 100%; border-collapse: collapse; margin-top: 6pt; }
th, td { border: 1px solid #999; padding: 4pt 5pt; font-size: 9pt; text-align: left; vertical-align: top; }
th { background: #f0f2f3; }
.footer { margin-top: 14pt; font-size: 8.5pt; color: #555; border-top: 1px solid #ccc; padding-top: 4pt; }
`;

const page = (title, inner) => `<!doctype html><html lang="en-NG"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${CSS}</style></head><body>${inner}</body></html>`;
const studentHead = (title, sub) => `
  <h1>${esc(title)}</h1>
  <p class="meta">${esc(sub)}</p>
  <div class="box"><strong>Student code:</strong> P______ &nbsp;&nbsp; <strong>Date:</strong> ______________ &nbsp;&nbsp; <strong>Class:</strong> SS2 / SS3</div>
  <p class="meta">Write only your anonymous code — never your name, phone number or email. Alice Academy pilot · approved lesson: ${esc(lesson.title)} · ${questions.length} questions · 10 minutes.</p>`;

const renderQuestions = (order = questions.map((_, i) => i)) => order.map((qi, n) => {
  const q = questions[qi];
  return `<div class="q"><p class="prompt">${n + 1}. ${esc(stripTeX(q.prompt))}</p><div class="opts">${q.options.map((o, oi) =>
    `<div class="opt"><span class="letter">${"ABCD"[oi]}</span><span>${esc(stripTeX(o))}</span></div>`).join("")}</div></div>`;
}).join("");

const files = {};

files["01-student-pre-test"] = page("Alice Academy pilot — Baseline check", studentHead("Baseline check", "Supervised pilot · before learning") + renderQuestions() + `<div class="footer">Answer every question. If you are unsure, choose your best answer — your score is only to show what changes after you learn. Hand this sheet to your teacher.</div>`);

// Post-test asks the same approved items, then three self-report lines (no personal data).
files["02-student-post-test"] = page("Alice Academy pilot — Post-learning check", studentHead("Post-learning check", "Supervised pilot · after learning") + renderQuestions() + `
  <div class="box"><p><strong>After learning, how confident are you?</strong> &nbsp; 1 ☐ &nbsp; 2 ☐ &nbsp; 3 ☐ &nbsp; 4 ☐ &nbsp; 5 ☐ &nbsp; <span class="meta">(1 = not confident, 5 = very confident)</span></p>
  <p><strong>Did it work on your phone?</strong> &nbsp; Yes ☐ &nbsp; No ☐ &nbsp; If no, what happened?</p><div class="line"></div></div>
  <div class="footer">Hand this sheet to your teacher with your anonymous code. Do not write your name.</div>`);

files["03-teacher-answer-key"] = page("Alice Academy pilot — teacher answer key & marking", `
  <h1>Teacher answer key</h1>
  <p class="meta">Approved lesson: ${esc(lesson.title)} · answer keys taken verbatim from the approved lesson content. 5 items, one mark each. Pre and post use identical items and marking.</p>
  ${questions.map((q, i) => `<div class="q"><p class="prompt">${i + 1}. ${esc(stripTeX(q.prompt))}</p><p><strong>Answer: ${"ABCD"[q.answer]} — ${esc(stripTeX(q.options[q.answer]))}</strong></p><p class="meta">${esc(stripTeX(q.explanation))}</p></div>`).join("")}
  <h2>Score recording sheet (anonymous codes only)</h2>
  <table><tr><th>Code</th><th>Pre /5</th><th>Post /5</th><th>Gain</th><th>Confidence (1–5)</th><th>Phone OK?</th><th>Notes (no names)</th></tr>
  ${Array.from({ length: 15 }, (_, i) => `<tr><td>P${String(i + 1).padStart(2, "0")}</td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join("")}</table>
  <p class="footer">Keep this sheet in the school, not in a public repo or chat group. Aggregate scores only when sharing results.</p>`);

files["04-student-exit-ticket"] = page("Alice Academy — daily exit ticket", `
  <h1>Daily exit ticket</h1>
  <p class="meta">Cut one slip per student. Anonymous code only — no names.</p>
  <div class="box"><strong>Code:</strong> P____ &nbsp; <strong>Date:</strong> ________ &nbsp; <strong>Lesson:</strong> ______________________</div>
  <p><strong>1. One thing I learned today:</strong></p><div class="line"></div><div class="line"></div>
  <p><strong>2. One thing that is still confusing:</strong></p><div class="line"></div><div class="line"></div>
  <p><strong>3. How was today&rsquo;s work?</strong> &nbsp; Too easy ☐ &nbsp; Just right ☐ &nbsp; Too hard ☐</p>
  <p><strong>4. Did it open on your phone?</strong> &nbsp; Yes ☐ &nbsp; No ☐ &nbsp; <strong>Data connection:</strong> Wi-Fi ☐ &nbsp; Mobile data ☐</p>
  <p class="footer">Hand to your teacher at the end of the session. One slip per lesson.</p>`);

files["05-bug-report-form"] = page("Alice Academy — pilot bug report", `
  <h1>Bug report</h1>
  <p class="meta">For teachers and students. Report the problem; do not include passwords or personal details. No pupil names in any bug report.</p>
  <div class="box"><strong>Date &amp; time:</strong> ____________________ &nbsp; <strong>Reported by code:</strong> P____ (or staff initials)</div>
  <p><strong>Page or lesson (URL or title):</strong></p><div class="line"></div>
  <p><strong>Phone / browser:</strong></p><div class="line"></div>
  <p><strong>Connection:</strong> Wi-Fi ☐ &nbsp; Mobile data ☐ &nbsp; Offline ☐</p>
  <p><strong>What did you expect to happen?</strong></p><div class="line"></div>
  <p><strong>What actually happened?</strong></p><div class="line"></div><div class="line"></div>
  <p><strong>What were you doing just before it happened?</strong></p><div class="line"></div>
  <p><strong>Severity:</strong> Blocks learning ☐ &nbsp; Annoying ☐ &nbsp; Cosmetic ☐</p>
  <p class="footer">Give this form to the pilot lead, who files it as a GitHub issue using the template in docs/STUDENT-PILOT.md. Never put a student&rsquo;s name in the issue.</p>`);

files["06-teacher-guide"] = page("Alice Academy pilot — teacher guide", `
  <h1>Supervised pilot — teacher guide</h1>
  <p class="meta">Basis: docs/STUDENT-PILOT.md. Audience: the supervising teacher and the pilot lead. Uses only approved lessons; no registration, no student accounts.</p>
  <h2>Before the first session</h2>
  <ol>
    <li>Give each participating student a code from the roster sheet (P01–P15). Keep the code–student link offline, in the school only. Codes never appear in GitHub or shared docs.</li>
    <li>Print the baseline check, post-learning check, exit tickets, bug report forms and answer-key sheet.</li>
    <li>Check the approved lesson opens on a phone without signing in: <strong>https://auntyalice.school/learn/lesson/functions-and-relations</strong></li>
    <li>Decide who collects paper sheets and who records scores (teacher only). No accounts are created for students.</li>
  </ol>
  <h2>Session routine (per lesson)</h2>
  <ol>
    <li>Students open the lesson on their phone and read the explanations and worked examples.</li>
    <li>Students answer the five practice questions in the page; the page gives instant feedback and explanations.</li>
    <li>Students complete the exit ticket (2 minutes) with their code.</li>
    <li>If something breaks, the teacher or student fills a bug report form. The pilot lead files it as a GitHub issue labelled <em>pilot</em>.</li>
  </ol>
  <h2>Before and after the pilot</h2>
  <p>Administer the baseline check before the first session and the post-learning check in the final week, under the same conditions (10 minutes, no notes). Mark with the answer key. Record only anonymous codes and scores on the recording sheet.</p>
  <h2>Data rules</h2>
  <ul>
    <li>No names, phone numbers, emails or photos in GitHub issues, PRs or commit messages.</li>
    <li>Anonymous codes are the only identifiers in any shared record.</li>
    <li>Paper sheets stay at the school and are stored securely by the teacher.</li>
    <li>Assessment results are never invented or extrapolated: report only what was collected.</li>
  </ul>
  <h2>What to watch for</h2>
  <ul>
    <li>Pages that open slowly on mobile data or lose styling offline.</li>
    <li>Questions that are confusing or have a debatable answer — report them; do not change content without academic review.</li>
    <li>Students who cannot start without help: note where they got stuck.</li>
  </ul>
  <p class="footer">Pilot lead: ____________________ &nbsp; Supervising teacher: ____________________ &nbsp; Start date: ____________</p>`);

files["07-code-roster"] = page("Alice Academy pilot — anonymous code roster", `
  <h1>Anonymous code roster</h1>
  <p class="meta">Teacher copy only. The code–student link is kept at the school and never committed to Git. Cut along the rows if useful.</p>
  <table><tr><th>Code</th><th>Class</th><th>Code issued (date)</th><th>Consent recorded (Y/N)</th><th>Notes</th></tr>
  ${Array.from({ length: 15 }, (_, i) => `<tr><td>P${String(i + 1).padStart(2, "0")}</td><td></td><td></td><td></td><td></td></tr>`).join("")}</table>
  <p class="footer">No names on this sheet. Store separately from the score sheet if possible.</p>`);

for (const [name, html] of Object.entries(files)) {
  const htmlPath = path.join(OUT, `${name}.html`);
  writeFileSync(htmlPath, html);
  execFileSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--print-to-pdf=" + path.join(OUT, `${name}.pdf`), "--no-pdf-header-footer", "file://" + htmlPath],
    { env: { ...process.env, LD_LIBRARY_PATH: path.join(process.env.HOME, "opt/chromelibs/usr/lib/x86_64-linux-gnu") }, stdio: "ignore" });
}
writeFileSync(path.join(OUT, "README.md"), `# Supervised pilot kit\n\nGenerated by \`node scripts/build-pilot-kit.mjs\` from the approved lesson \`${lesson.slug}\` (${questions.length} practice items).\n\n- 01-student-pre-test.pdf — baseline check\n- 02-student-post-test.pdf — post-learning check (+ confidence and phone check)\n- 03-teacher-answer-key.pdf — answer key, explanations and anonymous score sheet\n- 04-student-exit-ticket.pdf — daily exit ticket\n- 05-bug-report-form.pdf — bug report\n- 06-teacher-guide.pdf — teacher instructions and data rules\n- 07-code-roster.pdf — P01–P15 roster (teacher copy only)\n\nHTML sources are committed for regeneration; PDFs are committed for printing. No pupil data is included.\n`);
console.log("built", Object.keys(files).length, "pilot sheets for", lesson.slug, "with", questions.length, "approved questions");
