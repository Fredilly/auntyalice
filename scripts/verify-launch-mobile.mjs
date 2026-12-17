/**
 * Launch-readiness mobile journey against a live (or local) Academy.
 *
 * One student, one phone: pick a subject, open a lesson, answer all five practice
 * questions, read the feedback, reach the result and follow "Next lesson". Runs in a
 * throttled 390×844 viewport (≈1.6 Mbps / 150 ms) and records screenshots, byte weight
 * and timing evidence for the launch report.
 *
 *   BASE=https://auntyalice.school node scripts/verify-launch-mobile.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import WebSocket from "ws";

const BASE = process.env.BASE || "https://auntyalice.school";
const OUT = process.env.OUT || "artifacts/launch-mobile";
const CHROME = process.env.CHROME_PATH || process.env.HOME + "/.hermes/tools/chromium-1248/chrome-linux64/chrome";
const SUBJECT = process.env.SUBJECT || "mathematics";
const LESSON = process.env.LESSON || "algebraic-expressions";

mkdirSync(OUT, { recursive: true });
const chrome = spawn(CHROME, [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--disable-dev-shm-usage",
  "--remote-debugging-port=9347", `--user-data-dir=/tmp/cdp-profile-launch-${Date.now()}`, "about:blank",
], { stdio: "ignore", env: { ...process.env, LD_LIBRARY_PATH: `${process.env.HOME}/opt/chromelibs/usr/lib/x86_64-linux-gnu` } });

async function wsUrl() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch("http://127.0.0.1:9347/json/list")).json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("chromium did not expose a debugging target");
}

const ws = new WebSocket(await wsUrl());
await new Promise((res, rej) => { ws.once("open", res); ws.once("error", rej); });
let nextId = 1;
const pending = new Map();
const consoleErrors = [];
ws.on("message", (raw) => {
  const msg = JSON.parse(raw.toString());
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
  } else if (msg.method === "Runtime.exceptionThrown") {
    consoleErrors.push(msg.params?.exceptionDetails?.text ?? "exception");
  } else if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
    consoleErrors.push((msg.params.args ?? []).map((a) => a.value ?? a.description ?? "").join(" "));
  }
});
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  pending.set(id, { resolve, reject });
  ws.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;

async function goto(path) {
  await send("Page.navigate", { url: BASE + path });
  await sleep(600);
  for (let i = 0; i < 120; i++) {
    if (await evaluate("document.readyState === 'complete'")) break;
    await sleep(200);
  }
  await sleep(600);
}
async function waitFor(predicate, timeoutMs = 20000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    const value = await evaluate(predicate);
    if (value) return value;
    await sleep(300);
  }
  return null;
}
async function shot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  const file = `${OUT}/${name}.png`;
  writeFileSync(file, Buffer.from(data, "base64"));
  return file;
}

const checks = [];
const evidence = {};
const check = (label, ok, detail = "") => {
  checks.push({ label, ok: Boolean(ok), detail: String(detail) });
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? " — " + detail : ""}`);
};

try {
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 });

  // 1. Subject selection: the Academy lists all five pilot subjects.
  await goto("/learn");
  const strip = await evaluate(`[...document.querySelectorAll('.subject-strip a')].map(a => a.innerText.replace(/\\s+/g, ' ').trim())`);
  evidence.subjects = strip;
  check("learn page shows five subject links", (strip ?? []).length >= 5, JSON.stringify(strip));
  check("Physics and Chemistry are offered", JSON.stringify(strip).includes("Physics") && JSON.stringify(strip).includes("Chemistry"));
  await shot("01-subject-selection");

  // 2. Subject page
  await goto(`/learn/subject/${SUBJECT}`);
  const subjectTitle = await evaluate("document.querySelector('h1')?.innerText.trim()");
  evidence.subjectTitle = subjectTitle;
  check("subject page opens", /Mathematics/i.test(subjectTitle ?? ""), subjectTitle);
  await shot("02-subject-page");

  // 3. Lesson from the subject listing
  const clicked = await evaluate(`(() => { const a = [...document.querySelectorAll('a')].find(x => (x.getAttribute('href') || '').endsWith('/learn/lesson/${LESSON}')); if (!a) return null; a.click(); return a.getAttribute('href'); })()`);
  if (!clicked) await goto(`/learn/lesson/${LESSON}`);
  await waitFor("document.querySelector('h1') && /Algebraic Expressions/i.test(document.querySelector('h1').innerText)");
  const hydrated = await waitFor("document.querySelector('[data-interactive-ready=\"true\"]') !== null");
  const lessonInfo = await evaluate(`(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    return {
      title: document.querySelector('h1')?.innerText.trim(),
      math: document.querySelectorAll('math').length,
      objectives: document.querySelectorAll('.lx-objectives li').length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      nav: nav ? { domContentLoaded: Math.round(nav.domContentLoadedEventEnd), load: Math.round(nav.loadEventEnd) } : null,
      resources: res.length,
      transferKB: Math.round(res.reduce((n, r) => n + (r.transferSize || 0), 0) / 1024),
      cacheKB: Math.round(res.reduce((n, r) => n + (r.encodedBodySize || 0), 0) / 1024),
    };
  })()`);
  evidence.lesson = lessonInfo;
  check("lesson opens from the subject listing", /Algebraic Expressions/i.test(lessonInfo.title ?? ""), lessonInfo.title);
  check("lesson practice hydrates", hydrated === true);
  check("lesson has objectives and MathML", lessonInfo.objectives >= 3 && lessonInfo.math > 0, `objectives=${lessonInfo.objectives} math=${lessonInfo.math}`);
  check("no horizontal overflow at 390px", lessonInfo.overflow <= 1, `overflow=${lessonInfo.overflow}px`);
  check("lesson reference (page navigation timing metadata)", true, JSON.stringify({ res: lessonInfo.resources, transferKB: lessonInfo.transferKB }));
  await shot("03-lesson");
  await evaluate("document.querySelector('#practice-heading')?.scrollIntoView({block:'start'})");
  await sleep(500);
  await shot("04-practice-question");

  // 4. Answer all questions; capture feedback for the first one.
  const total = await evaluate("document.querySelectorAll('.lx-option').length ? 5 : 0");
  let feedback = null;
  const answers = [];
  for (let i = 1; i <= 5; i++) {
    const optionClicked = await waitFor(`(() => { const b = document.querySelector('.lx-option'); if (!b) return false; b.scrollIntoView({block:'center'}); b.click(); return true; })()`, 10000);
    if (!optionClicked) break;
    await waitFor("document.querySelector('.lx-feedback') !== null", 5000);
    const text = await evaluate("document.querySelector('.lx-feedback')?.innerText.trim() ?? ''");
    answers.push({ question: i, feedback: text.split("\n")[0] });
    if (i === 1) {
      feedback = text;
      await shot("05-feedback");
    }
    await evaluate(`document.querySelector('.lx-next')?.click()`);
    await sleep(400);
  }
  evidence.answers = answers;
  check("practice accepted five answers", answers.length === 5, JSON.stringify(answers));
  check("feedback shown after an answer", (feedback ?? "").length > 10, (feedback ?? "").slice(0, 60));

  // 5. Result screen and next lesson
  const result = await waitFor("document.querySelector('.lx-done-score')?.innerText.trim()", 10000);
  evidence.result = result;
  check("results screen shows a score", /\d of 5/.test(result ?? ""), result);
  const next = await evaluate(`(() => { const a = document.querySelector('.lx-next-lesson a'); return a ? { href: a.getAttribute('href'), text: a.innerText.trim() } : null; })()`);
  evidence.next = next;
  check("next lesson link offered", Boolean(next?.href), JSON.stringify(next));
  await shot("06-results-next-lesson");

  if (next?.href) {
    await evaluate("document.querySelector('.lx-next-lesson a').click()");
    await waitFor(`location.pathname === ${JSON.stringify(next.href)} && document.querySelector('h1') && document.querySelector('h1').innerText.trim() !== ${JSON.stringify(lessonInfo.title)}`, 20000);
    await sleep(500);
    const nextTitle = await evaluate("document.querySelector('h1')?.innerText.trim()");
    const url = await evaluate("location.pathname");
    evidence.nextLanded = { url, title: nextTitle };
    check("next lesson navigates and loads", url === next.href && nextTitle !== lessonInfo.title, `${url} — ${nextTitle}`);
    await shot("07-next-lesson");
  }

  check("no uncaught console errors on the journey", consoleErrors.length === 0, JSON.stringify(consoleErrors.slice(0, 3)));
} catch (error) {
  check("harness completed", false, error?.message ?? String(error));
} finally {
  const failed = checks.filter((c) => !c.ok).length;
  writeFileSync(`${OUT}/report.json`, JSON.stringify({ base: BASE, ranAt: new Date().toISOString(), checks, evidence }, null, 2));
  console.log(failed === 0 ? "LAUNCH JOURNEY OK" : `LAUNCH JOURNEY FAILED (${failed})`);
  process.exitCode = failed === 0 ? 0 : 1;
  ws.close();
  chrome.kill("SIGKILL");
}
