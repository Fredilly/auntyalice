#!/usr/bin/env node
/**
 * Persistent loop supervisor. Runs under systemd, so it survives agent budget exhaustion,
 * gateway restarts and host reboots, and resumes whatever was unfinished.
 *
 * Rules that make it safe to leave running unattended:
 *  - a verdict is bound to a commit SHA; the same SHA is never re-reviewed, so it cannot
 *    spin and burn reviewer credits
 *  - an empty diff is skipped rather than reviewed
 *  - a task only becomes `accepted` when its verdict says PASS *and* CI for that exact SHA
 *    passed; otherwise it stays `changes_requested`
 *
 *   node tools/alice-supervisor.mjs --once     (one pass, for cron or a manual nudge)
 *   node tools/alice-supervisor.mjs            (daemon loop, under systemd)
 */
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, readdirSync, existsSync, appendFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const ROOT = process.env.ALICE_ROOT || join(homedir(), "projects/auntyalice");
const QUEUE = process.env.ALICE_QUEUE || join(homedir(), ".alice-queue");
const LOOP = join(ROOT, "tools/alice-loop.mjs");
const INTERVAL = Number(process.env.ALICE_INTERVAL_S || 180);
for (const d of ["tasks", "results", "verdicts", "logs"]) mkdirSync(join(QUEUE, d), { recursive: true });

const log = (m) => appendFileSync(join(QUEUE, "logs", "supervisor.log"), `${new Date().toISOString()} ${m}\n`);
const sh = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8", timeout: 120_000, ...opts });
  return { code: r.status ?? 1, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim() };
};

function headSha() {
  return sh("git", ["rev-parse", "HEAD"]).out;
}

function ciForSha(sha) {
  // absent gh, or no runs yet, resolves to "unknown" — never to "passed"
  const r = sh("gh", ["run", "list", "--commit", sha, "--json", "conclusion,status,workflowName", "--limit", "10"]);
  if (r.code !== 0) return { state: "unknown", detail: r.err.slice(0, 200) };
  try {
    const runs = JSON.parse(r.out || "[]");
    if (!runs.length) return { state: "none", detail: "no runs for this sha" };
    const bad = runs.find((x) => x.conclusion && !["success", "skipped", "neutral"].includes(x.conclusion));
    if (bad) return { state: "failed", detail: `${bad.workflowName}: ${bad.conclusion}` };
    const pending = runs.find((x) => x.status !== "completed");
    if (pending) return { state: "pending", detail: `${pending.workflowName}: ${pending.status}` };
    return { state: "passed", detail: `${runs.length} run(s) green` };
  } catch {
    return { state: "unknown", detail: "unparseable gh output" };
  }
}

function heartbeat(extra = "") {
  writeFileSync(join(QUEUE, "heartbeat.json"), JSON.stringify({
    at: new Date().toISOString(), pid: process.pid, head: headSha().slice(0, 8), note: extra,
  }, null, 2));
}

function tasks() {
  return readdirSync(join(QUEUE, "tasks"))
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(QUEUE, "tasks", f), "utf8")));
}

function save(task) {
  writeFileSync(join(QUEUE, "tasks", `${task.id}.json`), JSON.stringify(task, null, 2));
}

function changedSince(sha) {
  const r = sh("git", ["diff", "--stat", "origin/main", "HEAD"]);
  return r.out.length > 0;
}

function pass(task) {
  // A loop that cannot find its worker is not healthy: exiting makes systemd report the
  // failure instead of the process sitting quiet forever and looking fine.
  if (!existsSync(LOOP)) {
    log("FATAL loop script missing — refusing to report healthy");
    process.exit(3);
  }

  for (const t of tasks()) {
    if (t.state === "accepted") continue;

    const sha = headSha();
    // UNRESOLVED means the reviewer never produced a judgment (missing binary, timeout,
    // malformed output). That is an infrastructure failure, not a verdict: retry it, but
    // not endlessly — after three unresolved attempts the task waits for a human.
    if (t.reviewedSha === sha && t.lastVerdict === "UNRESOLVED" && (t.unresolved ?? 0) < 3) {
      t.unresolved = (t.unresolved ?? 0) + 1;
      t.reviewedSha = null;
      save(t);
      log(`${t.id} retrying after UNRESOLVED (${t.unresolved}/3)`);
    }
    if (t.reviewedSha === sha) {
      // same tree already reviewed: only CI can move this task forward
      if (t.lastVerdict === "PASS") {
        const ci = ciForSha(sha);
        if (ci.state === "passed") {
          t.state = "accepted"; t.ci = ci.detail; save(t);
          log(`${t.id} ACCEPTED at ${sha.slice(0, 8)} — ${ci.detail}`);
        } else {
          log(`${t.id} PASS at ${sha.slice(0, 8)} waiting on CI: ${ci.state} (${ci.detail})`);
        }
      } else {
        log(`${t.id} at ${sha.slice(0, 8)} is ${t.lastVerdict || "unreviewed"}; waiting for new work`);
      }
      continue;
    }

    if (!changedSince(sha)) { log(`${t.id} no diff vs origin/main; skipping`); continue; }

    log(`${t.id} reviewing ${sha.slice(0, 8)}`);
    const r = sh("node", [LOOP, "review", "--id", t.id, "--base", "origin/main"], { timeout: 1_500_000 });
    const verdict = r.code === 0 ? "PASS" : (r.out.includes('"verdict": "UNRESOLVED"') ? "UNRESOLVED" : "FAIL");
    const fresh = JSON.parse(readFileSync(join(QUEUE, "tasks", `${t.id}.json`), "utf8"));
    fresh.reviewedSha = sha;
    fresh.lastVerdict = verdict;
    fresh.state = verdict === "PASS" ? "reviewed_pass" : "changes_requested";
    save(fresh);
    log(`${t.id} ${verdict} at ${sha.slice(0, 8)} (exit ${r.code})`);
  }
}

if (process.argv.includes("--once")) {
  pass();
  heartbeat("once");
  process.exit(0);
}

log("supervisor started");
for (;;) {
  try { pass(); heartbeat("loop"); } catch (e) { log(`error: ${e.message}`); }
  await new Promise((r) => setTimeout(r, INTERVAL * 1000));
}
