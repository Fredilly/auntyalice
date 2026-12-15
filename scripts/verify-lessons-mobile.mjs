/**
 * Mobile rendering gate for every published lesson.
 *
 * Asserting "the page returns 200" is what let raw TeX ship. This renders each lesson
 * in Chromium at 360px and asserts the *output*: real MathML nodes, no raw TeX in the
 * visible text, mistake blocks rendered, and no horizontal overflow.
 *
 *   BASE=http://localhost:3001 node scripts/verify-lessons-mobile.mjs
 */
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { writeFileSync } from "node:fs";


// Local runs use the bundled Chromium; CI points at the runner's Chrome.
const CHROME = process.env.CHROME_BIN || process.env.CHROME_PATH
  || (process.env.HOME + "/.hermes/tools/chromium-1248/chrome-linux64/chrome");
// 3000 is what the preview service serves; 3001 was a stale default that made every
// local run measure a dead port and report empty lessons.
const BASE = process.env.BASE || "http://localhost:3000";
const PORT = 9336;

// minMath and expectMath are per lesson, taken from what each lesson actually teaches.
// They are floors, not tuned-to-pass numbers: a lesson that gains more maths still passes,
// a lesson that loses its maths fails.
const LESSONS = [
  { slug: "laws-of-indices", minMath: 5, expectMath: ["msup", "mfrac"] },
  { slug: "quadratic-equations", minMath: 6, expectMath: ["msqrt", "mfrac"] },
  { slug: "simple-interest", minMath: 4, expectMath: ["mfrac"] },
  // two expressions in this lesson: the percentage definition and the profit worked step
  { slug: "percentages-and-profit", minMath: 2, expectMath: ["mfrac"] },
  { slug: "simultaneous-equations", minMath: 3, expectMath: [] },
  { slug: "mean-median-mode", minMath: 4, expectMath: ["mfrac"] },
  { slug: "sets-and-venn-diagrams", minMath: 5, expectMath: [] },
  { slug: "probability", minMath: 5, expectMath: ["mfrac"] },
  // base notation is written with subscripts (1101₂); this lesson has no superscripts
  { slug: "number-bases", minMath: 4, expectMath: ["msub"] },
  { slug: "variation", minMath: 5, expectMath: ["mfrac"] },
  { slug: "algebraic-fractions", minMath: 6, expectMath: ["mfrac"] },
  { slug: "angles-and-parallel-lines", minMath: 4, expectMath: [], minFigures: 1 },
  { slug: "ratio-and-proportion", minMath: 3, expectMath: ["mfrac"] },
  { slug: "approximation-and-rounding", minMath: 2, expectMath: ["msup"] },
  { slug: "triangles-and-congruence", minMath: 2, expectMath: [], minFigures: 1 },
  { slug: "polygons", minMath: 2, expectMath: ["mfrac"], minFigures: 1 },
  { slug: "circle-theorems", minMath: 2, expectMath: [], minFigures: 1 },
  { slug: "mensuration", minMath: 3, expectMath: ["mfrac", "msup"], minFigures: 1 },
  { slug: "bearings", minMath: 2, expectMath: [], minFigures: 1 },
  { slug: "sequences-and-series", minMath: 3, expectMath: ["mfrac", "msup"] },
  { slug: "change-of-subject", minMath: 3, expectMath: ["msqrt"] },
  { slug: "algebraic-expressions", minMath: 3, expectMath: ["msup"] },
  { slug: "trigonometry-sohcahtoa", minMath: 3, expectMath: ["mfrac"], minFigures: 1 },
  { slug: "sine-and-cosine-rules", minMath: 3, expectMath: ["mfrac", "msup"] },
  { slug: "cumulative-frequency", minMath: 0, expectMath: [], minFigures: 1 },
  { slug: "pie-charts", minMath: 2, expectMath: ["mfrac"], minFigures: 0 },
];

// CI has one fixture lesson, not fifteen. GATE_LESSONS narrows the run without letting it
// become a no-op: an empty list is a hard failure, not a silent pass.
const ONLY = (process.env.GATE_LESSONS || "").split(",").map((s) => s.trim()).filter(Boolean);
const selected = ONLY.length ? LESSONS.filter((l) => ONLY.includes(l.slug)) : LESSONS;
if (selected.length === 0) {
  console.error("REFUSING: no lessons selected — the gate would pass without checking anything");
  process.exit(1);
}

// A fresh profile every run: the app registers a service worker, and a reused profile
// serves the previous revision from cache — which is how this gate kept "failing" fixes
// that were already applied server-side.
const PROFILE = `/tmp/cdp-mobile-${Date.now()}`;
const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
  "--disable-dev-shm-usage", "--disable-application-cache",
  // let Chrome choose the port and record it: a fixed port collides when a previous run
  // has not released it, and the gate then reports "no debugging target" with no clue why
  "--remote-debugging-port=0", `--user-data-dir=${PROFILE}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  // Chrome writes the port it actually bound to. Reading it is the only reliable way to
  // find the endpoint when the port is not fixed.
  let port = 0;
  for (let i = 0; i < 80 && !port; i++) {
    try {
      const first = readFileSync(`${PROFILE}/DevToolsActivePort`, "utf8").split("\n")[0];
      port = Number(first) || 0;
    } catch {}
    if (!port) await sleep(250);
  }
  if (!port) throw new Error(`no debugging target: Chrome never opened a DevTools port (${CHROME})`);
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error(`no debugging target: port ${port} opened but no page target appeared`);
}

// Node 22 ships a global WebSocket — no dependency needed, which matters in CI
const ws = new WebSocket(await target());
await new Promise((res, rej) => {
  ws.addEventListener("open", res, { once: true });
  ws.addEventListener("error", rej, { once: true });
});
let id = 1;
const pending = new Map();
ws.addEventListener("message", (event) => {
  const m = JSON.parse(typeof event.data === "string" ? event.data : event.data.toString());
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.reject(new Error(m.error.message)) : p.resolve(m.result); }
});
const send = (method, params = {}) => new Promise((resolve, reject) => { const i = id++; pending.set(i, { resolve, reject }); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expr) => {
  const evaluation = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (evaluation.exceptionDetails) throw new Error(evaluation.exceptionDetails.exception?.description || evaluation.exceptionDetails.text || "Browser evaluation failed");
  return evaluation.result.value;
};

let failures = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? " — " + detail : ""}`);
};

try {
  await send("Page.enable");
  await send("Runtime.enable");
  const VIEWPORT = Number(process.env.WIDTH || 360);
  await send("Emulation.setDeviceMetricsOverride", { width: VIEWPORT, height: 800, deviceScaleFactor: 2, mobile: true });
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });

  for (const lesson of selected) {
    await send("Page.navigate", { url: `${BASE}/learn/lesson/${lesson.slug}` });
    await sleep(2200);
    for (let i = 0; i < 20 && !(await js("document.body.innerText.length > 500")); i++) await sleep(400);

    // open every worked step first — maths inside a collapsed step is not rendered
    // count the gates before opening them — after revealing, none remain
    const revealsAtLoad = await js("document.querySelectorAll('.lx-reveal').length");

    // one click per tick: React must re-render before the next button is on screen,
    // otherwise twelve clicks hit the same element and the steps stay hidden
    for (let i = 0; i < 12; i++) {
      const clicked = await js("(() => { const b = document.querySelector('.lx-reveal'); if (!b) return false; b.click(); return true; })()");
      if (!clicked) break;
      await sleep(220);
    }
    // wait until every step is actually revealed, rather than a fixed nap
    for (let i = 0; i < 20; i++) {
      const left = await js("document.querySelectorAll('.lx-reveal').length");
      if (left === 0) break;
      await sleep(250);
    }
    await sleep(400);

    const report = await js(`(async () => {
      const text = document.body.innerText;
      const html = document.querySelector('main')?.innerHTML ?? '';
      const counts = {};
      for (const tag of ['math','msqrt','mfrac','msup','msub','mtext']) counts[tag] = document.querySelectorAll(tag).length;
      const docWidth = document.documentElement.scrollWidth;
      const viewWidth = document.documentElement.clientWidth;
      const mistakes = document.querySelectorAll('.lx-mistake').length;
      const objectives = document.querySelectorAll('.lx-objectives li').length;
      const reveals = document.querySelectorAll('.lx-reveal').length;
      const workedBlocks = document.querySelectorAll('.lx-worked').length;
      // figures are isolated data: SVGs inside an <img>; a broken image would still be
      // countable, so require a decoded bitmap and a rendered box larger than nothing
      // data: SVGs decode asynchronously; measuring immediately reports every diagram as
      // undecoded. Wait for settle, then require a real bitmap and a real box.
      const figs = [...document.querySelectorAll('img.lx-figure-art, .lx-figure-art img')];
      await Promise.all(figs.map((img) => new Promise((done) => {
        if (img.complete) return done();
        const finish = () => done();
        img.addEventListener("load", finish, { once: true });
        img.addEventListener("error", finish, { once: true });
        setTimeout(finish, 3000);
      })));
      const figures = figs.filter((img) => img.complete && img.naturalWidth > 0
        && img.getBoundingClientRect().width > 40 && img.getBoundingClientRect().height > 20).length;
      const brokenFigures = figs.length - figures;
      const matches = [...text.matchAll(/\\\\([a-zA-Z]{2,})/g)];
      const rawTexMatches = matches.map((m) => m[1]);
      // "$f(x) = 3x - 2$" renders as literal dollars when a field skips the maths
      // renderer and carries no backslash command, so match inline-maths spans too.
      // Money ("$10 to $20") is skipped: no operator and not a bare symbol.
      const dollarMatches = [...text.matchAll(/\\$([^$\\n]{1,60})\\$/g)].map((m) => m[1])
        .filter((inner) => /[\\^_=]/.test(inner) || /^[a-zA-Z][a-zA-Z0-9]*$/.test(inner))
        .map((inner) => "$" + inner + "$");
      // the surrounding words identify which block leaked, not just which command
      const rawTexContext = matches[0] ? text.slice(Math.max(0, matches[0].index - 45), matches[0].index + 25).replace(/\\s+/g, " ") : "";
      // name the element that actually overflows, rather than guessing at the cause
      let widest = { sel: 'none', w: 0 };
      for (const el of document.querySelectorAll('main *')) {
        const r = el.getBoundingClientRect();
        if (r.width > widest.w) {
          widest = { sel: el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.split(' ')[0] : ''), w: Math.round(r.width) };
        }
      }
      return { counts, figures, brokenFigures, workedBlocks, widest, rawTex: rawTexMatches.length > 0 || dollarMatches.length > 0, rawTexSample: [...rawTexMatches, ...dollarMatches].slice(0, 3).join(","), rawTexContext, docWidth, viewWidth, mistakes, objectives, reveals, h1: document.querySelector('h1')?.textContent?.trim() ?? '' };
    })()`);

    check(`${lesson.slug}: renders`, report.h1.length > 0, report.h1);
    check(`${lesson.slug}: has MathML`, report.counts.math >= lesson.minMath, `${report.counts.math} nodes, floor ${lesson.minMath}`);
    for (const tag of lesson.expectMath) {
      check(`${lesson.slug}: contains <${tag}>`, report.counts[tag] >= 1, String(report.counts[tag]));
    }
    check(`${lesson.slug}: no raw TeX in visible text`, report.rawTex === false,
      report.rawTex ? `"${report.rawTexSample}" near: ...${report.rawTexContext}...` : "");
    check(`${lesson.slug}: objectives present`, report.objectives >= 3, `${report.objectives}`);
    check(`${lesson.slug}: common mistakes rendered`, report.mistakes >= 2, `${report.mistakes}`);
    // a lesson with a worked example must gate it behind a reveal; one that teaches
    // without a worked example is reported, not silently treated as passing
    if (report.workedBlocks > 0) {
      check(`${lesson.slug}: worked steps gated`, revealsAtLoad >= 1, `${revealsAtLoad} reveal control(s) at load`);
    } else {
      console.log(`NOTE ${lesson.slug}: no worked example on this lesson`);
    }
    if (lesson.minFigures) {
      check(`${lesson.slug}: diagram present`, report.figures >= lesson.minFigures, `${report.figures} decoded figure(s)`);
      if (report.brokenFigures) check(`${lesson.slug}: diagrams decode`, false, `${report.brokenFigures} undecoded`);
    }
    check(`${lesson.slug}: no horizontal overflow`, report.docWidth <= report.viewWidth + 1,
      `${report.docWidth}px vs ${report.viewWidth}px · widest ${report.widest.sel} ${report.widest.w}px`);

    // Real hit-testing, not DOM click(): a fixed nav covering the button must fail.
    const count = await js("Number(document.querySelector('.lx-count')?.textContent.split('/')[1])");
    check(`${lesson.slug}: practice questions available`, Number.isInteger(count) && count > 0);
    for (let n = 0; n < count; n++) {
      const tap = async (selector) => {
        const point = await js(`(() => { const el=document.querySelector(${JSON.stringify(selector)}); if(!el || el.disabled) return null; el.scrollIntoView({block:'center',behavior:'instant'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2,y=r.top+r.height/2; const hit=document.elementFromPoint(x,y); return hit && el.contains(hit)?{x,y}:null; })()`);
        if (!point) return false;
        await send("Input.dispatchMouseEvent", {type:"mousePressed",button:"left",clickCount:1,...point});
        await send("Input.dispatchMouseEvent", {type:"mouseReleased",button:"left",clickCount:1,...point});
        await sleep(150);
        return true;
      };
      const selectedAnswer = await tap(".lx-option:not(:disabled)");
      check(`${lesson.slug}: question ${n+1} answer tappable`, selectedAnswer);
      if (!selectedAnswer) break;
      check(`${lesson.slug}: answer feedback`, await js("!!document.querySelector('.lx-feedback')"));
      const advanced = await tap(".quiz-actions .lx-next");
      check(`${lesson.slug}: question ${n+1} next tappable`, advanced);
      if (!advanced) break;
      check(`${lesson.slug}: progression`, await js(n+1===count ? "!!document.querySelector('.lx-done-score')" : `document.querySelector('.lx-count').textContent.trim().startsWith('${n+2} /')`));
    }

    const { data } = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(`/tmp/mobile-${lesson.slug}.png`, Buffer.from(data, "base64"));
  }
} catch (error) {
  failures++;
  console.log("FAIL harness —", error.message);
} finally {
  console.log(failures
    ? `MOBILE VERIFICATION FAILED (${failures})`
    : `MOBILE VERIFICATION PASSED (${selected.length} lessons)`);
  process.exitCode = failures ? 1 : 0;
  ws.close();
  chrome.kill("SIGKILL");
}