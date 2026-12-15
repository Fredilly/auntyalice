/**
 * Whole-site rendering sweep: every learner route, at phone and desktop width.
 * Reports overflow, raw TeX, missing controls and tap-target failures. Non-zero exit
 * when anything fails, so CI fails with it.
 *
 *   BASE=http://localhost:3000 node scripts/verify-routes.mjs
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const BASE = process.env.BASE || "http://localhost:3000";
const CHROME = process.env.CHROME_BIN || process.env.CHROME_PATH
  || process.env.HOME + "/.hermes/tools/chromium-1248/chrome-linux64/chrome";
const PORT = 9334;

const ROUTES = [
  ["/learn", "dashboard"],
  ["/learn/subject/mathematics", "subject browsing"],
  ["/learn/subject/english", "subject browsing"],
  ["/learn/subject/biology", "subject browsing"],
  ["/learn/lesson/biology-cell-structure", "science lesson with diagram"],
  ["/learn/lesson/laws-of-indices", "lesson with maths and figures"],
  ["/learn/lesson/circle-theorems", "geometry lesson"],
  ["/learn/lesson/change-of-subject", "lesson without a figure"],
  ["/learn/revision", "revision drill"],
  ["/learn/diagnostic", "diagnostic"],
  ["/learn/exam", "timed examination"],
  ["/offline", "offline page"],
];

const WIDTHS = [[320, 720, "small"], [360, 800, "phone"], [390, 844, "large-phone"], [1280, 900, "desktop"]];

const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, "--no-sandbox",
  "--disable-gpu", "--disable-dev-shm-usage", "--user-data-dir=/tmp/sweep-profile", "about:blank"],
  { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const pages = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).filter((p) => p.type === "page");
      if (pages[0]) return pages[0].webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("no chrome");
}

const ws = new WebSocket(await target());
await new Promise((res, rej) => { ws.addEventListener("open", res, { once: true }); ws.addEventListener("error", rej, { once: true }); });
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(typeof e.data === "string" ? e.data : e.data.toString()); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;

await send("Page.enable"); await send("Runtime.enable");

const failures = [];
const note = (ok, name, detail) => { if (!ok) failures.push({ name, detail }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); };

for (const [width, height, label] of WIDTHS) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: label === "phone" });
  for (const [route, what] of ROUTES) {
    await send("Page.navigate", { url: BASE + route });
    await sleep(2200);
    const name = `${label} ${route}`;

    const status = await js("document.title");
    note(!!status, `${name}: renders`);

    const overflow = await js("(() => { const w = document.documentElement.clientWidth; const bad = [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > w + 1).map(e => e.className || e.tagName); return { w, worst: bad.slice(0, 4).map(s => s), detail: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > w + 1).slice(0,3).map(e => ({ t: e.tagName, c: (e.className||'').toString().slice(0,30), h: e.getAttribute('href'), r: Math.round(e.getBoundingClientRect().right), l: Math.round(e.getBoundingClientRect().left), wd: Math.round(e.getBoundingClientRect().width) })) }; })()");
    note(overflow.worst.length === 0, `${name}: no horizontal overflow`, overflow.worst.length ? JSON.stringify(overflow.detail) : `width ${overflow.w}`);

    // visible text only: the serialized RSC payload repeats every source string, so a raw
    // HTML grep reports Markdown that no reader ever sees
    const markdown = await js("(() => { const t = document.body.innerText || ''; const hits = []; if (/\\*\\*[^*\\n]+\\*\\*/.test(t)) hits.push('**bold**'); if (/(^|[^*])\\*[^*\\n]+\\*(?!\\*)/.test(t)) hits.push('*italic*'); if (/^#{1,3} /m.test(t)) hits.push('#heading'); return hits; })()");
    note(markdown.length === 0, `${name}: no visible Markdown`, markdown.join(", "));

    const rawTex = await js(`(() => { const t = document.body.innerText || ""; const hits = [];
      for (const m of t.matchAll(/\\\\([a-zA-Z]{2,})/g)) hits.push(m[1]);
      for (const m of t.matchAll(/\\$([^$\\n]{1,60})\\$/g)) { const inner = m[1];
        if (/[\\\\^_=]/.test(inner) || /^[a-zA-Z][a-zA-Z0-9]*$/.test(inner)) hits.push("$" + inner + "$"); }
      return hits.slice(0, 3); })()`);
    note(rawTex.length === 0, `${name}: no raw TeX`, rawTex.join(" "));

    if (label === "phone") {
      // WCAG 2.2 SC 2.5.8 sets the floor at 24x24 CSS px; 44px is Apple/Google guidance.
      // Fail only below the standard, and report buttons under 44px separately so the
      // number stays honest instead of failing on inline text links.
      const targets = await js("(() => { const below24 = []; const smallButtons = []; for (const e of document.querySelectorAll('button, a, [role=button]')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; if (r.height < 24 || r.width < 24) below24.push((e.textContent||e.tagName).trim().slice(0,24)); else if (e.tagName === 'BUTTON' && r.height < 44) smallButtons.push((e.textContent||'').trim().slice(0,24)); } return { below24, smallButtons }; })()");
      note(targets.below24.length === 0, `${name}: controls >= 24px (WCAG 2.5.8)`, targets.below24.slice(0,3).join(" | "));
      if (targets.smallButtons.length) console.log(`NOTE ${name}: ${targets.smallButtons.length} button(s) under 44px`);
    }

    if (route === "/learn") {
      const links = await js("document.querySelectorAll('a[href^=\"/learn/lesson/\"]').length");
      note(links > 0, `${name}: lists lessons`, String(links));
    }

    const img = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(`/tmp/sweep-${label}-${route.replace(/\//g, "_")}.png`, Buffer.from(img.result.data, "base64"));
  }
}

console.log(failures.length ? `ROUTE SWEEP FAILED (${failures.length})` : "ROUTE SWEEP PASSED");
try { ws.close(); } catch {}
chrome.kill("SIGKILL");
process.exitCode = failures.length ? 1 : 0;