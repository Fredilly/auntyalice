/**
 * Verifies the daily-practice and CBT refinements on a live phone viewport (390×844):
 * dashboard daily card, daily-mix cap, local progress + streak, development-sample labels on
 * a preview CBT, attempt history, and approved-paper progress.
 *
 *   BASE=https://auntyalice.school node scripts/verify-daily-mobile.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import WebSocket from "ws";

const BASE = process.env.BASE || "https://auntyalice.school";
const OUT = process.env.OUT || "artifacts/daily-mobile";
const CHROME = process.env.CHROME_PATH || process.env.HOME + "/.hermes/tools/chromium-1248/chrome-linux64/chrome";
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--disable-dev-shm-usage",
  "--remote-debugging-port=9349", `--user-data-dir=/tmp/cdp-profile-daily-${Date.now()}`, "about:blank"],
  { stdio: "ignore", env: { ...process.env, LD_LIBRARY_PATH: `${process.env.HOME}/opt/chromelibs/usr/lib/x86_64-linux-gnu` } });
async function wsUrl() {
  for (let i = 0; i < 80; i++) {
    try {
      const page = (await (await fetch("http://127.0.0.1:9349/json/list")).json()).find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("no debugging target");
}
const ws = new WebSocket(await wsUrl());
await new Promise((res, rej) => { ws.once("open", res); ws.once("error", rej); });
let nextId = 1;
const pending = new Map();
const errors = [];
ws.on("message", (raw) => {
  const msg = JSON.parse(raw.toString());
  if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
  else if (msg.method === "Runtime.exceptionThrown") errors.push(msg.params?.exceptionDetails?.text ?? "exception");
});
const send = (method, params = {}) => new Promise((resolve, reject) => { const id = nextId++; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
async function goto(path) {
  await send("Page.navigate", { url: BASE + path });
  await sleep(500);
  for (let i = 0; i < 120; i++) { if (await evaluate("document.readyState === 'complete'")) break; await sleep(200); }
  await sleep(800);
}
async function waitFor(pred, ms = 15000) {
  const start = Date.now();
  while (Date.now() - start < ms) { const v = await evaluate(pred); if (v) return v; await sleep(300); }
  return null;
}
async function shot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(data, "base64"));
}

const checks = [];
const check = (label, ok, detail = "") => { checks.push({ label, ok: Boolean(ok), detail: String(detail) }); console.log(`${ok ? "PASS" : "FAIL"} ${label}${detail ? " — " + detail : ""}`); };

try {
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 });

  // Fresh device.
  await goto("/learn");
  await evaluate("localStorage.clear()");
  await goto("/learn");
  await waitFor("document.querySelector('.dash-daily') !== null");
  const daily0 = await evaluate("document.querySelector('.dash-daily')?.innerText.replace(/\\s+/g, ' ').trim() ?? ''");
  check("dashboard shows today's practice goal", /0 of 10 questions/.test(daily0), daily0);
  await shot("01-dashboard-daily");

  // Daily mix: capped and explained.
  const mixHref = await evaluate(`(() => { const a = [...document.querySelectorAll('a')].find(x => x.getAttribute('href') === '/learn/revision?topics=all'); if (!a) return null; a.click(); return a.getAttribute('href'); })()`);
  await sleep(700);
  const bar = await waitFor("document.querySelector('.mock-bar')?.innerText.replace(/\\s+/g, ' ').trim() ?? ''");
  const total = Number((/(\d+) of (\d+)/i.exec(bar ?? "") ?? [])[2] ?? 0);
  check("daily mix opens from the dashboard", mixHref === "/learn/revision?topics=all", mixHref ?? "no link");
  check("daily mix is capped at 10 questions", total > 0 && total <= 10, bar);
  await shot("02-daily-mix");

  // Answer the whole set.
  let answered = 0;
  for (let i = 1; i <= total; i++) {
    await evaluate(`(() => { const input = document.querySelector('.mock-option input'); if (!input) return false; input.click(); return true; })()`);
    await waitFor("document.querySelector('.rev-feedback') !== null", 4000);
    await evaluate("document.querySelector('.mock-actions .cta')?.click()");
    answered++;
    await sleep(250);
  }
  const complete = await waitFor("document.querySelector('.mock-results h2')?.innerText.trim() ?? ''");
  check("revision completes with a score", /\d+ of \d+ correct/.test(complete ?? ""), complete);
  await shot("03-revision-complete");

  // Progress and streak on the dashboard.
  await goto("/learn");
  await waitFor("document.querySelector('.dash-daily') !== null");
  const daily1 = await evaluate("document.querySelector('.dash-daily')?.innerText.replace(/\\s+/g, ' ').trim() ?? ''");
  const stats = await evaluate("document.querySelector('.dash-stats')?.innerText.replace(/\\s+/g, ' ').trim() ?? ''");
  check("dashboard counts today's answers", new RegExp(`${total} of 10 questions`).test(daily1), daily1);
  check("streak starts at 1 day", /1-day streak/.test(daily1), daily1);
  check("questions answered stat is nonzero", /^\d+/.test(stats) && !/^0/.test(stats), stats);
  const stored = await evaluate("JSON.parse(localStorage.getItem('alice.progress.v1') || '{}')");
  check("progress is stored locally without any account", Boolean(stored?.days) && Object.keys(stored.lessons ?? {}).length > 0, JSON.stringify(Object.keys(stored ?? {})));
  await shot("04-dashboard-progress");

  // Preview CBT: clearly labelled, attempt history saved, progress untouched.
  await goto("/learn/exam?subject=mathematics&n=20&minutes=10");
  await waitFor("document.querySelector('.cbt-shell') !== null");
  const badges = await evaluate("document.querySelectorAll('.cbt-sample-badge').length");
  check("preview CBT start screen carries a development-sample label", badges >= 1, String(badges));
  await shot("05-cbt-sample-start");
  await evaluate("document.querySelector('.cbt-primary')?.click()");
  await waitFor("document.querySelector('.cbt-live') !== null");
  check("live sample CBT keeps the development-sample label", await evaluate("document.querySelectorAll('.cbt-live .cbt-sample-badge').length") >= 1);
  for (let i = 0; i < 3; i++) {
    await evaluate("document.querySelector('.cbt-option')?.click()");
    await evaluate(`document.querySelector('.cbt-foot .cbt-primary')?.click()`);
    await sleep(200);
  }
  await shot("06-cbt-live");
  await evaluate("document.querySelector('.cbt-submit')?.click()");
  const cbtResult = await waitFor("document.querySelector('.cbt-result-head .cbt-title')?.innerText.trim() ?? ''");
  check("sample CBT submits to a result", /\d+ \/ \d+/.test(cbtResult ?? ""), cbtResult);
  check("sample result is labelled", await evaluate("document.querySelectorAll('.cbt-sample-badge').length") >= 1);
  await shot("07-cbt-sample-result");

  await goto("/learn/exam?subject=mathematics&n=20&minutes=10");
  await waitFor("document.querySelector('.cbt-shell') !== null");
  const hist = await evaluate("document.querySelector('.cbt-history')?.innerText.replace(/\\s+/g, ' ').trim() ?? ''");
  check("CBT shows the previous sitting from this device", /Your last sitting:/.test(hist), hist);
  await shot("08-cbt-history");

  await goto("/learn");
  await waitFor("document.querySelector('.dash-stats') !== null");
  const statsAfterPreview = await evaluate("document.querySelector('.dash-stats strong')?.innerText.trim() ?? ''");
  check("preview CBT did not change approved progress", statsAfterPreview === String(total), `${statsAfterPreview} vs ${total}`);

  // Approved CBT (published paper, n=5): no sample label and progress recorded.
  await goto("/learn/exam?subject=mathematics&n=5&minutes=10");
  await waitFor("document.querySelector('.cbt-shell') !== null");
  const approvedBadge = await evaluate("document.querySelectorAll('.cbt-sample-badge').length");
  check("approved paper carries no sample label", approvedBadge === 0, String(approvedBadge));
  await evaluate("document.querySelector('.cbt-primary')?.click()");
  await waitFor("document.querySelector('.cbt-live') !== null");
  for (let i = 0; i < 5; i++) {
    await evaluate("document.querySelector('.cbt-option')?.click()");
    await evaluate(`document.querySelector('.cbt-foot .cbt-primary')?.click()`);
    await sleep(200);
  }
  await evaluate("document.querySelector('.cbt-submit')?.click()");
  await waitFor("document.querySelector('.cbt-result-head .cbt-title') !== null");
  await shot("09-cbt-approved-result");
  const progressAfter = await evaluate("JSON.parse(localStorage.getItem('alice.progress.v1') || '{}')");
  const dayKeys = Object.keys(progressAfter.days ?? {});
  check("approved CBT records answers into local lesson progress", dayKeys.length > 0 && (progressAfter.days[dayKeys[0]]?.answered ?? 0) > total, JSON.stringify(progressAfter.days));
  check("no uncaught console errors", errors.length === 0, JSON.stringify(errors.slice(0, 3)));
} catch (error) {
  check("harness completed", false, error?.message ?? String(error));
} finally {
  writeFileSync(`${OUT}/report.json`, JSON.stringify({ base: BASE, ranAt: new Date().toISOString(), checks }, null, 2));
  const failed = checks.filter((c) => !c.ok).length;
  console.log(failed === 0 ? "DAILY MOBILE OK" : `DAILY MOBILE FAILED (${failed})`);
  process.exitCode = failed ? 1 : 0;
  ws.close(); chrome.kill("SIGKILL");
}
