#!/usr/bin/env node
/**
 * Browser verification for every preview lesson at 320, 360 and 390px.
 *
 * Preview lessons are the ones a teacher has submitted and nobody has approved. They must render
 * the real student experience — maths as MathML, figures that decode, answerable questions with
 * explanations — while making clear they are not published. This gate proves both, and fails
 * loudly if the browser is missing, no lessons are found, or nothing actually runs.
 *
 *   BASE=http://127.0.0.1:3000 node scripts/verify-preview-mobile.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import { previewLessons } from "../app/lib/preview-library.mjs";
import { isPublicDemo } from "../app/lib/preview-designation.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:3000";
const OUT = process.env.OUT || "artifacts/preview-mobile";
const CHROME = process.env.CHROME_PATH || "/usr/bin/google-chrome";
const WIDTHS = (process.env.WIDTHS || "320,360,390").split(",").map(Number);
const ONLY = process.env.GATE_LESSONS ? new Set(process.env.GATE_LESSONS.split(",")) : null;

if (!existsSync(CHROME)) {
  console.error(`FAIL: no browser at ${CHROME}. Set CHROME_PATH. A skipped browser run is not a pass.`);
  process.exit(1);
}
const lessons = previewLessons.filter((l) => !ONLY || ONLY.has(l.slug));
if (!lessons.length) {
  console.error("FAIL: no preview lessons discovered — the gate would pass vacuously.");
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const profile = `/tmp/preview-mobile-${Date.now()}`;
const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu",
  "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });

let port = null;
for (let i = 0; i < 150 && !port; i++) {
  await sleep(200);
  try { port = (await import("node:fs")).readFileSync(`${profile}/DevToolsActivePort`, "utf8").split("\n")[0].trim(); } catch {}
}
if (!port) { console.error("FAIL: Chrome never opened a DevTools port"); chrome.kill(); process.exit(1); }

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener("message", (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? {}); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;

await send("Page.enable"); await send("Runtime.enable");

let checks = 0; const failures = [];
const fail = (msg) => failures.push(msg);

for (const width of WIDTHS) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 2, mobile: width < 768 });
  for (const lesson of lessons) {
    const url = `${BASE}/learn/lesson/${lesson.slug}`;
    await send("Page.navigate", { url });
    await sleep(1100);

    if (!isPublicDemo(lesson.slug)) {
      // Unapproved content must not be readable by an anonymous visitor, even with the URL.
      // The custom 404 no longer says "not found", so detection must key on its actual copy.
      const leaked = await evaluate(`(() => {
        const t = document.body.innerText || "";
        return t.trim().length > 0 && !/that page isn.t here/i.test(t);
      })()`);
      checks += 1;
      if (leaked) fail(`${width}px ${lesson.slug}: unapproved lesson is readable without a staff identity`);
      continue;
    }

    const probe = await evaluate(`(() => {
      const text = document.body.innerText;
      const maths = document.querySelectorAll('math').length;
      const svgs = document.querySelectorAll('svg').length;
      const broken = [...document.images].filter(i => i.complete && i.naturalWidth === 0).length;
      return {
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
        maths, svgs, broken,
        notice: /awaiting independent academic review|awaiting academic review|Learning preview/i.test(text),
        claimsPublished: /\\bpublished\\b|academically approved/i.test(text),
        title: document.title,
      };
    })()`);
    checks += 7;
    if (!probe) { fail(`${width}px ${lesson.slug}: page did not evaluate (navigation failed)`); continue; }
    if (probe.scroll > probe.client + 1) fail(`${width}px ${lesson.slug}: horizontal overflow ${probe.scroll} > ${probe.client}`);
    if (probe.title.startsWith("404") || /not found/i.test(probe.title)) fail(`${width}px ${lesson.slug}: lesson did not render (${probe.title})`);
    if (probe.broken) fail(`${width}px ${lesson.slug}: ${probe.broken} image(s) failed to decode`);
    if (!probe.notice) fail(`${width}px ${lesson.slug}: missing the "awaiting academic review" notice — an unreviewed lesson must not look approved`);
    if (probe.claimsPublished) fail(`${width}px ${lesson.slug}: page claims content is published or academically approved`);
    const expectMaths = JSON.stringify(lesson.content).includes("\\\\") || JSON.stringify(lesson.content).includes("^{");
    if (expectMaths && probe.maths === 0) fail(`${width}px ${lesson.slug}: lesson contains maths but rendered no MathML`);

    // Writing lessons are assessed by rubric, not by a question. Both shapes must prove
    // themselves: a practice lesson by answering, a writing lesson by carrying its rubric.
    const hasPracticeBlock = (lesson.content?.blocks ?? []).some((b) => b.type === "practice");
    const hasWritingBlock = (lesson.content?.blocks ?? []).some((b) => b.type === "essay" || b.type === "assignment");
    const interaction = await evaluate(`(async () => {
      const option = [...document.querySelectorAll('button, [role="button"]')].find(b => /^[A-D][).]?\\s/.test(b.innerText.trim()) || b.getAttribute('data-option'));
      if (!option) return { found: false };
      option.click();
      await new Promise(r => setTimeout(r, 700));
      const after = document.body.innerText;
      return { found: true, feedback: /correct|explanation|because|answer/i.test(after) };
    })()`);
    checks += 2;
    if (hasPracticeBlock) {
      if (!interaction?.found) fail(`${width}px ${lesson.slug}: no answerable question found`);
      else if (!interaction.feedback) fail(`${width}px ${lesson.slug}: answering a question produced no feedback`);
    } else if (hasWritingBlock) {
      const writing = await evaluate(`(() => ({
        rubric: document.querySelectorAll(".lx-rubric-row").length,
        essay: document.querySelectorAll(".lx-essay-para").length,
        assignment: document.querySelectorAll(".lx-assignment").length,
      }))()`);
      checks += 1;
      if (!writing?.rubric) fail(`${width}px ${lesson.slug}: writing lesson has no marking rubric`);
      if (!writing?.essay && !writing?.assignment) fail(`${width}px ${lesson.slug}: writing lesson has neither a model essay nor an assignment`);
    } else {
      fail(`${width}px ${lesson.slug}: lesson has neither practice nor a writing experience`);
    }

    if (failures.length && failures.at(-1)?.startsWith(`${width}px ${lesson.slug}`)) {
      const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
      writeFileSync(`${OUT}/FAIL-${width}-${lesson.slug}.png`, Buffer.from(shot.data, "base64"));
    }
  }
  const shot = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${OUT}/sample-${width}.png`, Buffer.from(shot.data, "base64"));
  console.log(`completed ${width}px · ${lessons.length} lessons`);
}

ws.close(); chrome.kill();
writeFileSync(`${OUT}/summary.txt`, `widths ${WIDTHS.join(",")} · lessons ${lessons.length} · checks ${checks} · failures ${failures.length}\n\n${failures.join("\n")}`);
if (!checks) { console.error("FAIL: no assertions executed"); process.exit(1); }
if (failures.length) { console.error(`PREVIEW MOBILE FAILED (${failures.length} of ${checks})\n${failures.join("\n")}`); process.exit(1); }
console.log(`PREVIEW MOBILE PASSED (${checks} assertions over ${lessons.length} lessons at ${WIDTHS.join("/")}px)`);
