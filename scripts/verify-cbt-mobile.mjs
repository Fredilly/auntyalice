/**
 * Browser check of the whole CBT cycle at 360px: start, answer, flag, autosave, resume,
 * submit, score, revision links. Screenshots land in /tmp and are printed.
 */
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
// Node 22 ships a global WebSocket

const BASE = process.env.BASE || "https://agriculture-now-mas-item.trycloudflare.com";
const AUTH = "Basic " + Buffer.from("alice:alice-preview-2026").toString("base64");
const CHROME = process.env.HOME + "/.hermes/tools/chromium-1248/chrome-linux64/chrome";
const PORT = 9333;

const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, "--no-sandbox", "--disable-gpu",
  "--disable-dev-shm-usage", "--user-data-dir=/tmp/cbt-profile", "about:blank",
], { stdio: "ignore", env: { ...process.env } });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let id = 0;
const pending = new Map();

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const pages = (await r.json()).filter((p) => p.type === "page");
      if (pages[0]) return pages[0].webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("no chrome target");
}

const ws = new WebSocket(await target());
await new Promise((res, rej) => { ws.addEventListener("open", res, { once: true }); ws.addEventListener("error", rej, { once: true }); });
ws.addEventListener("message", (e) => {
  const m = JSON.parse(typeof e.data === "string" ? e.data : e.data.toString());
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expr) => (await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
const shot = async (name) => {
  const r = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: false });
  const p = `/tmp/${name}.png`;
  writeFileSync(p, Buffer.from(r.result.data, "base64"));
  console.log("SHOT", p);
};

await send("Page.enable");
await send("Runtime.enable");
await send("Network.enable");
await send("Network.setExtraHTTPHeaders", { headers: { Authorization: AUTH } });
await send("Emulation.setDeviceMetricsOverride", { width: 360, height: 800, deviceScaleFactor: 2, mobile: true });

await send("Page.navigate", { url: `${BASE}/learn/exam` });
await sleep(3000);
// each run must start from a clean slate, or a leftover sitting turns the start screen
// into a resume prompt and every later assertion fails for the wrong reason
await js("window.localStorage.clear()");
await send("Page.reload");
await sleep(3000);

const results = [];
const check = (name, ok, detail = "") => { results.push({ name, ok }); console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? " — " + detail : ""}`); };

check("exam page loaded", (await js("document.body.innerText")).includes("Mathematics mock examination"));
await shot("cbt-01-start");

await js("[...document.querySelectorAll('button')].find(b => b.textContent.includes('Start timed paper')).click()");
await sleep(1200);
check("timer visible", await js("!!document.querySelector('.cbt-clock')"), await js("document.querySelector('.cbt-clock')?.textContent"));
// the map is collapsed by default now
await js("document.querySelector('.cbt-nav-toggle')?.click()");
await sleep(500);
check("question map opens", (await js("document.querySelectorAll('.cbt-dot').length")) > 0, String(await js("document.querySelectorAll('.cbt-dot').length")));
await js("document.querySelector('.cbt-nav-toggle')?.click()");
await sleep(300);
await shot("cbt-02-question");

await js("document.querySelectorAll('.cbt-option')[0].click()");
await sleep(400);
await js("document.querySelector('.cbt-flag').click()");
await sleep(600);
await js("document.querySelector('.cbt-nav-toggle')?.click()");
await sleep(400);
check("answer recorded", (await js("document.querySelectorAll('.cbt-dot.answered').length")) > 0);
check("flag recorded", (await js("document.querySelectorAll('.cbt-dot.flagged').length")) > 0);
// attempts are namespaced by subject and question set, so any alice.cbt.* key counts
check("autosave written", !!(await js("Object.keys(window.localStorage).some(k => k.startsWith('alice.cbt.'))")));
await shot("cbt-03-answered-flagged");

await send("Page.reload");
await sleep(3000);
const resumeText = await js("document.body.innerText");
check("resume prompt after reload", resumeText.includes("Resume your paper?"), "");
await shot("cbt-04-resume");

await js("[...document.querySelectorAll('button')].find(b => b.textContent.includes('Continue where')).click()");
await sleep(1200);
await js("document.querySelector('.cbt-nav-toggle')?.click()");
await sleep(400);
check("resumed with saved answer", (await js("document.querySelectorAll('.cbt-dot.answered').length")) > 0);

await js("[...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Submit').click()");
await sleep(1500);
const resultText = await js("document.body.innerText");
check("score shown", /\d+ \/ \d+/.test(resultText), (resultText.match(/\d+ \/ \d+/) || [])[0]);
check("topic breakdown shown", await js("document.querySelectorAll('.cbt-topic').length") > 0, String(await js("document.querySelectorAll('.cbt-topic').length")));
check("explanation shown", await js("document.querySelectorAll('.cbt-q').length") > 0);
const revLinks = await js("document.querySelectorAll('a.cbt-topic-link').length");
check("revision links", revLinks > 0, String(revLinks));
await shot("cbt-05-results");

await js("[...document.querySelectorAll('a.cbt-topic-link')][0]?.click()");
await sleep(2500);
check("revision link navigates to a lesson", (await js("location.pathname")).startsWith("/learn/lesson/"), await js("location.pathname"));
await shot("cbt-06-revision");

const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `CBT VERIFICATION FAILED (${failed})` : `CBT VERIFICATION PASSED (${results.length})`);
try { ws.close(); } catch {}
chrome.kill("SIGKILL");
process.exitCode = failed ? 1 : 0;
