/**
 * Quality checks for the WAEC pilot launch: accessibility basics, low-bandwidth weight,
 * paint timing and offline reload of a cached lesson at a 390×844 phone viewport.
 *
 *   BASE=https://auntyalice.school node scripts/verify-launch-quality.mjs
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
import WebSocket from "ws";

const BASE = process.env.BASE || "https://auntyalice.school";
const OUT = process.env.OUT || "artifacts/launch-mobile";
const CHROME = process.env.CHROME_PATH || process.env.HOME + "/.hermes/tools/chromium-1248/chrome-linux64/chrome";
const LESSON = process.env.LESSON || "algebraic-expressions";
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--disable-dev-shm-usage",
  "--remote-debugging-port=9348", `--user-data-dir=/tmp/cdp-profile-quality-${Date.now()}`, "about:blank"],
  { stdio: "ignore", env: { ...process.env, LD_LIBRARY_PATH: `${process.env.HOME}/opt/chromelibs/usr/lib/x86_64-linux-gnu` } });
async function wsUrl() {
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch("http://127.0.0.1:9348/json/list")).json();
      if (list.find((t) => t.type === "page")?.webSocketDebuggerUrl) return list.find((t) => t.type === "page").webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("no debugging target");
}
const ws = new WebSocket(await wsUrl());
await new Promise((res, rej) => { ws.once("open", res); ws.once("error", rej); });
let nextId = 1;
const pending = new Map();
ws.on("message", (raw) => {
  const msg = JSON.parse(raw.toString());
  if (msg.id && pending.has(msg.id)) { const p = pending.get(msg.id); pending.delete(msg.id); msg.error ? p.reject(new Error(msg.error.message)) : p.resolve(msg.result); }
});
const send = (method, params = {}) => new Promise((resolve, reject) => { const id = nextId++; pending.set(id, { resolve, reject }); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;
async function goto(path) {
  await send("Page.navigate", { url: BASE + path });
  for (let i = 0; i < 120; i++) { if (await evaluate("document.readyState === 'complete'")) break; await sleep(200); }
  await sleep(800);
}

const results = {};
try {
  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 });
  // Cold-cache: a fresh browser profile plus explicitly disabled HTTP cache for the measured load.
  await send("Network.setCacheDisabled", { cacheDisabled: true });

  await goto(`/learn/lesson/${LESSON}`);
  await sleep(1500);
  results.a11y = await evaluate(`(() => {
    const imgs = [...document.images];
    const svgs = [...document.querySelectorAll('svg')];
    const buttons = [...document.querySelectorAll('button')];
    const inputs = [...document.querySelectorAll('input, select, textarea')];
    const unlabeledButtons = buttons.filter(b => !(b.innerText || '').trim() && !b.getAttribute('aria-label') && !b.getAttribute('aria-labelledby') && !b.getAttribute('title')).length;
    const unlabeledInputs = inputs.filter(i => !('labels' in i && i.labels && i.labels.length) && !i.getAttribute('aria-label') && !i.getAttribute('aria-labelledby') && i.type !== 'hidden').length;
    const decorativeSvg = svgs.filter(s => s.getAttribute('role') !== 'img' && !s.getAttribute('aria-hidden')).length;
    const unnamedSvg = svgs.filter(s => s.getAttribute('role') === 'img' && !s.getAttribute('aria-label') && !s.querySelector('title')).length;
    const h1 = document.querySelectorAll('h1').length;
    const headings = [...document.querySelectorAll('h1,h2,h3,h4')].map(h => Number(h.tagName[1]));
    let skips = 0; for (let i = 1; i < headings.length; i++) if (headings[i] - headings[i-1] > 1) skips++;
    return {
      lang: document.documentElement.lang,
      viewportMeta: document.querySelector('meta[name=viewport]')?.content ?? null,
      images: imgs.length, imagesMissingAlt: imgs.filter(i => !i.hasAttribute('alt')).length,
      svgs: svgs.length, decorativeSvg, unnamedSvg,
      buttons: buttons.length, unlabeledButtons, inputs: inputs.length, unlabeledInputs,
      h1, headingSkips: skips,
      mainLandmark: Boolean(document.querySelector('main')),
      skipLink: Boolean(document.querySelector('a[href="#main"], .skip-link')),
      touchTargetsUnder44: buttons.filter(b => { const r = b.getBoundingClientRect(); return r.width > 0 && (r.width < 44 || r.height < 44); }).length,
      htmlSizeKB: Math.round(document.documentElement.outerHTML.length / 1024),
      overflow: document.documentElement.scrollWidth - window.innerWidth,
    };
  })()`);

  results.performance = await evaluate(`(() => {
    const paints = Object.fromEntries(performance.getEntriesByType('paint').map(p => [p.name, Math.round(p.startTime)]));
    const nav = performance.getEntriesByType('navigation')[0];
    const res = performance.getEntriesByType('resource');
    const byType = (re) => res.filter(r => re.test(r.name)).reduce((n, r) => n + (r.transferSize || 0), 0);
    return {
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd), loadMs: Math.round(nav.loadEventEnd),
      paints,
      requests: res.length + 1,
      transferKB: Math.round((nav.transferSize + res.reduce((n, r) => n + (r.transferSize || 0), 0)) / 1024),
      transferKiB: Number(((nav.transferSize + res.reduce((n, r) => n + (r.transferSize || 0), 0)) / 1024).toFixed(1)),
      coldCache: true,
      jsKB: Math.round(byType(/\\.js(\\?|$)/) / 1024), cssKB: Math.round(byType(/\\.css(\\?|$)/) / 1024),
      imageKB: Math.round(byType(/\\.(?:png|jpe?g|webp|avif|svg)(\\?|$)/) / 1024),
      fontKB: Math.round(byType(/\\.(?:woff2?|ttf)(\\?|$)/) / 1024),
      mathNodes: document.querySelectorAll('math').length,
      resources: res.map(r => ({ n: r.name.split('/').pop(), b: r.transferSize || 0 })).sort((a, b) => b.b - a.b),
    };
  })()`);

  // service worker + offline reload of the visited lesson
  let controlled = false;
  for (let i = 0; i < 20; i++) { controlled = await evaluate("Boolean(navigator.serviceWorker && navigator.serviceWorker.controller)"); if (controlled) break; await sleep(1000); }
  results.serviceWorkerControls = controlled;
  await send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });
  await goto(`/learn/lesson/${LESSON}`);
  await sleep(1200);
  results.offline = await evaluate(`(() => {
    const h1 = document.querySelector('h1')?.innerText.trim() ?? '';
    const styled = document.styleSheets.length > 0 && parseFloat(getComputedStyle(document.querySelector('h1') || document.body).fontSize) > 20;
    return { h1, styled, textLength: document.body.innerText.length };
  })()`);
  await send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
} catch (error) {
  results.error = error?.message ?? String(error);
} finally {
  writeFileSync(`${OUT}/quality.json`, JSON.stringify({ base: BASE, ranAt: new Date().toISOString(), ...results }, null, 2));
  console.log(JSON.stringify(results, null, 2));
  ws.close(); chrome.kill("SIGKILL");
}
