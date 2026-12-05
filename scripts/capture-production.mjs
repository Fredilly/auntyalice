#!/usr/bin/env node
/**
 * Production visual acceptance: capture the public pages at the four widths we promise,
 * and fail if any page overflows horizontally.
 *
 *   BASE=https://auntyalice.fredilly.workers.dev node scripts/capture-production.mjs
 *   OUT=artifacts/screenshots  (default)
 *
 * Runs in CI where Chrome is installed (CHROME_PATH). No dependencies beyond node and Chrome.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";

const BASE = process.env.BASE || "https://auntyalice.fredilly.workers.dev";
const OUT = process.env.OUT || "artifacts/screenshots";
const CHROME = process.env.CHROME_PATH || process.env.CHROME_BIN || "/usr/bin/google-chrome";
const WIDTHS = [320, 360, 390, 1440];
const PAGES = ["/", "/primary", "/secondary", "/admissions", "/school-life", "/learn", "/learn/mock"];

if (!existsSync(CHROME)) {
  console.error(`no browser at ${CHROME}; set CHROME_PATH`);
  process.exit(1);
}

mkdirSync(OUT, { recursive: true });
const profile = `/tmp/prodcap-${Date.now()}`;
const chrome = spawn(CHROME, [
  "--headless=new", "--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu",
  "--hide-scrollbars", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank",
], { stdio: "ignore" });

const portFile = `${profile}/DevToolsActivePort`;
let port = null;
for (let i = 0; i < 100 && !port; i++) {
  await sleep(200);
  try { port = (await import("node:fs")).readFileSync(portFile, "utf8").split("\n")[0].trim(); } catch {}
}
if (!port) { console.error("no debugging target: Chrome never opened a DevTools port"); chrome.kill(); process.exit(1); }

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r, { once: true }));

let id = 0;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result ?? {}); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => { const n = ++id; pending.set(n, res); ws.send(JSON.stringify({ id: n, method, params })); });

await send("Page.enable");
await send("Runtime.enable");

const failures = [];
for (const width of WIDTHS) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: 900, deviceScaleFactor: 1, mobile: width < 768 });
  for (const path of PAGES) {
    const url = `${BASE}${path}`;
    await send("Page.navigate", { url });
    await sleep(1200);

    const measured = await send("Runtime.evaluate", {
      expression: `(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
        broken: [...document.images].filter(i => i.complete && i.naturalWidth === 0).map(i => i.currentSrc || i.src),
        title: document.title,
      }))()`,
      returnByValue: true,
    });
    const v = measured.result?.value ?? {};
    if (v.scroll > v.client + 1) failures.push(`${width}px ${path}: horizontal overflow ${v.scroll} > ${v.client}`);
    if (v.broken?.length) failures.push(`${width}px ${path}: ${v.broken.length} image(s) failed to decode`);

    const shot = await send("Page.captureScreenshot", {
      format: "png", captureBeyondViewport: width < 768, fromSurface: true,
    });
    const name = `${width}${path.replace(/\//g, "_") || "_home"}.png`;
    writeFileSync(`${OUT}/${name}`, Buffer.from(shot.data, "base64"));
    console.log(`${v.scroll > v.client + 1 ? "FAIL" : "ok  "} ${width}px ${path}`);
  }
}

ws.close();
chrome.kill();
console.log(failures.length ? `\nVISUAL ACCEPTANCE FAILED (${failures.length})\n${failures.join("\n")}` : "\nVISUAL ACCEPTANCE PASSED");
process.exit(failures.length ? 1 : 0);
