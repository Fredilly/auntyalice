/** Builds the printable Batch 1 teacher recording pack + manifest CSV (no audio is synthesised). */
import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ORAL_FILES } from "./oral-delivery-files.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "reports/oral-delivery");
const CHROME = process.env.CHROME_PATH || path.join(process.env.HOME, ".hermes/tools/chromium-1248/chrome-linux64/chrome");
mkdirSync(OUT, { recursive: true });

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const csvCell = (s) => `"${String(s).replace(/"/g, '""')}"`;
const header = ["file", "lesson", "target", "script", "recordedBy", "recordedOn", "consentToUseVoice", "reviewer", "reviewedOn", "decision", "notes"];
const rows = ORAL_FILES.map((i) => [i.file, i.lesson, i.target, i.script, "", "", "", "", "", "PENDING", ""]);
writeFileSync(path.join(OUT, "recording-manifest.csv"), [header, ...rows].map((r) => r.map(csvCell).join(",")).join("\n") + "\n");

const html = `<!doctype html><html lang="en-NG"><head><meta charset="utf-8"><title>Oral English teacher recording pack — Batch 1</title><style>
@page{size:A4;margin:15mm}body{font:10.5pt/1.4 Arial,Helvetica,sans-serif;color:#14110f}h1{font-size:19pt;margin:0 0 4pt}h2{font-size:12.5pt;margin:14pt 0 4pt}p{margin:4pt 0}.meta{color:#555;font-size:9pt}table{width:100%;border-collapse:collapse;margin-top:6pt}th,td{border:1px solid #999;padding:3.5pt 5pt;font-size:9pt;text-align:left}th{background:#f0f2f3}.box{border:1px solid #999;border-radius:4px;padding:8pt;margin:8pt 0}.line{border-bottom:1px solid #777;height:16pt}
</style></head><body>
<h1>Oral English — teacher recording pack (Batch 1)</h1>
<p class="meta">Alice Academy · WAEC Oral English · 22 files · matches docs/ORAL-RECORDING-PACK.md and docs/ORAL-DELIVERY-WORKFLOW.md</p>
<div class="box"><strong>No synthetic or generated speech is used.</strong> Record with your own voice on a phone in a quiet room. Record each item twice with a one-second pause, then stop. Peak around −6 dB, no clipping. WAV 44.1 kHz mono preferred; M4A is accepted at delivery and converted locally.</div>
<h2>Who is recording</h2>
<p>Teacher name: _______________________________ &nbsp; Date: ____________ &nbsp; School / centre: _______________________________</p>
<p>Consent to use my recorded voice for Alice Academy Oral English lessons: &nbsp; Yes ☐ &nbsp; No ☐</p>
<p class="meta">I confirm these recordings are my own voice, made for Alice Academy, and may be used in the six Oral English lessons after named review.</p>
<h2>The 22 files (name them exactly)</h2>
<table><tr><th>#</th><th>File name</th><th>Lesson</th><th>Target</th><th>Say / instruction</th></tr>
${ORAL_FILES.map((i, n) => `<tr><td>${n + 1}</td><td><code>${esc(i.file)}</code></td><td>${esc(i.lesson)}</td><td>${esc(i.target)}</td><td>${esc(i.script)}</td></tr>`).join("")}
</table>
<h2>Recording order (one long take is fine — the editor splits at the pauses)</h2>
<p><strong>Block 1 — vowels:</strong> sheep, sheep. ship, ship. fool, fool. full, full. bed, bed. bad, bad.</p>
<p><strong>Block 2 — minimal pairs:</strong> sheep — ship. seat — sit. leave — live. fool — full. pool — pull. bed — bad. pen — pan. ship — chip. thin — tin. (each pair twice, beat between words)</p>
<p><strong>Block 3 — word stress:</strong> REcord. Play the REcord. reCORD. Please reCORD it. INcrease. An INcrease in fees. inCREASE. Prices inCREASE.</p>
<p><strong>Block 4 — emphatic stress &amp; intonation:</strong> I did not take the book (stress <em>I</em>, four times). I did not take the book (stress <em>the book</em>, four times). Are you coming? (rising) then You are coming. (falling).</p>
<h2>After recording — delivery steps</h2>
<ol>
<li>Put the 22 files (or the single long take plus a note of cut points) in a folder named <code>oral-batch-1-&lt;date&gt;</code>.</li>
<li>Run <code>node scripts/check-oral-delivery.mjs &lt;folder&gt; --out manifest.json</code> to confirm all 22 files are present. It does not publish anything.</li>
<li>Send the folder to the pilot lead; the build converts to Opus/MP3 locally with <code>node scripts/build-oral-audio.mjs --from &lt;folder&gt;</code>.</li>
<li>A named teacher reviewer listens and signs off in the staff studio. Until that sign-off, lessons stay submitted and no objective is marked complete.</li>
</ol>
<h2>Named reviewer sign-off</h2>
<p>I confirm the six vowels and contrasts are accurate Standard English models and the stress / intonation patterns match the syllabus. &nbsp; Reviewer name: _______________________________ &nbsp; Date: ____________ &nbsp; Decision: Approve ☐ &nbsp; Return for retake ☐</p>
<p class="meta">No automatic publication. The reviewer identity and date are recorded in the manifest and the staff review flow.</p>
</body></html>`;
writeFileSync(path.join(OUT, "teacher-recording-batch1.html"), html);
execFileSync(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--print-to-pdf=" + path.join(OUT, "teacher-recording-batch1.pdf"), "--no-pdf-header-footer", "file://" + path.join(OUT, "teacher-recording-batch1.html")],
  { env: { ...process.env, LD_LIBRARY_PATH: path.join(process.env.HOME, "opt/chromelibs/usr/lib/x86_64-linux-gnu") }, stdio: "ignore" });
writeFileSync(path.join(OUT, "README.md"), `# Oral English delivery — Batch 1\n\n- \`teacher-recording-batch1.pdf\` — printable pack for the named teacher (22 files, script, consent, sign-off).\n- \`recording-manifest.csv\` — template; \`recordedBy\` / \`reviewer\` / \`decision\` stay blank / PENDING until a named teacher fills them.\n\nValidate a delivery folder with \`node scripts/check-oral-delivery.mjs <folder> --out manifest.json\`. Conversion is local (\`scripts/build-oral-audio.mjs --from <folder>\`). No synthetic audio, no automatic publication.\n`);
console.log("built oral delivery pack:", ORAL_FILES.length, "files");
