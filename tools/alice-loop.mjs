#!/usr/bin/env node
/**
 * File-based orchestration for the Alice engineering loop.
 *
 * Herdr is the monitoring surface, not a dependency: every step here completes with or
 * without a TUI, a pane, or an attached client. State lives on disk so an interrupted
 * session resumes exactly where it stopped.
 *
 *   node tools/alice-loop.mjs enqueue --id T1 --title "..." --accept "criteria"
 *   node tools/alice-loop.mjs review  --id T1 --scope "src/..."
 *   node tools/alice-loop.mjs verdicts --id T1
 *   node tools/alice-loop.mjs status
 *
 * A review runs `codex exec` non-interactively in a read-only sandbox, so the reviewer
 * cannot edit the tree, and the verdict is written to a file by the CLI itself rather
 * than scraped from scrollback.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, appendFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = process.env.ALICE_ROOT || process.cwd();
const QUEUE = process.env.ALICE_QUEUE || join(homedir(), ".alice-queue");
for (const d of ["tasks", "results", "verdicts", "logs"]) mkdirSync(join(QUEUE, d), { recursive: true });

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? fallback : process.argv[i + 1];
};
const cmd = process.argv[2];

function taskPath(id) { return join(QUEUE, "tasks", `${id}.json`); }
function loadTask(id) {
  if (!existsSync(taskPath(id))) { console.error(`no task ${id}`); process.exit(2); }
  return JSON.parse(readFileSync(taskPath(id), "utf8"));
}

function buildDiff(base) {
  // copy the index so a staged-then-reverted file cannot vanish from the review
  const tmpIndex = join(QUEUE, "index.tmp");
  const env = { ...process.env, GIT_INDEX_FILE: tmpIndex };
  try {
    // diff against the merge base with the base branch, so a review covers the whole PR,
    // not only the work left uncommitted
    execFileSync("git", ["read-tree", base], { cwd: ROOT, env });
    execFileSync("git", ["add", "-A"], { cwd: ROOT, env });
    return execFileSync("git", ["diff", "--cached", base], { cwd: ROOT, env, maxBuffer: 32 * 1024 * 1024 }).toString();
  } catch (e) {
    return `(could not build diff: ${e.message})`;
  }
}

if (cmd === "enqueue") {
  const id = arg("id");
  const task = {
    id,
    title: arg("title", "(untitled)"),
    acceptance: arg("accept", ""),
    state: "assigned",
    attempts: 0,
    createdAt: new Date().toISOString(),
  };
  writeFileSync(taskPath(id), JSON.stringify(task, null, 2));
  appendFileSync(join(QUEUE, "logs", "queue.log"), `${task.createdAt} assigned ${id}: ${task.title}\n`);
  console.log(JSON.stringify(task, null, 2));
  process.exit(0);
}

if (cmd === "review") {
  const task = loadTask(arg("id"));
  const token = randomBytes(4).toString("hex");
  const attempt = (task.attempts ?? 0) + 1;
  const base = arg("base", "origin/main");
  const diff = buildDiff(base);
  const scope = arg("scope", "");

  const packet = [
    `You are the independent reviewer for task ${task.id}: ${task.title}.`,
    `Acceptance criteria: ${task.acceptance || "(none stated)"}`,
    scope ? `Focus on: ${scope}` : "",
    "",
    "Review the diff below. You may not edit files. Judge only what the diff shows.",
    "Answer with a final line of exactly:",
    `VERDICT ${token}: PASS    or    VERDICT ${token}: FAIL`,
    "and, above it, your findings. One verdict line only; it must be the last non-empty line.",
    "",
    "```diff",
    diff.slice(0, 120_000),
    "```",
  ].join("\n");

  const packetPath = join(QUEUE, "logs", `${task.id}-${token}.prompt.md`);
  const verdictPath = join(QUEUE, "verdicts", `${task.id}-${attempt}.md`);
  writeFileSync(packetPath, packet, { mode: 0o600 });

  const started = Date.now();
  let exitCode = 0;
  try {
    execFileSync("codex", [
      "exec", "-s", "read-only", "-c", "approval_policy=never",
      "--skip-git-repo-check", "-C", ROOT,
      "-o", verdictPath, "-",
    ], { input: packet, cwd: ROOT, stdio: ["pipe", "pipe", "pipe"], timeout: 900_000, maxBuffer: 32 * 1024 * 1024 });
  } catch (e) {
    exitCode = e.status ?? 1;
  }

  const body = existsSync(verdictPath) ? readFileSync(verdictPath, "utf8") : "";
  const lines = body.split("\n").filter((l) => l.trim());
  const hits = lines.filter((l) => l.includes(`VERDICT ${token}:`));
  const last = (lines.at(-1) ?? "").trim();
  const exact = new RegExp(`^VERDICT ${token}: (PASS|FAIL)$`);
  let verdict = "UNRESOLVED";
  if (hits.length !== 1) {
    verdict = hits.length ? "AMBIGUOUS" : "UNRESOLVED";
  } else if (!exact.test(last)) {
    // the verdict line must be the final non-empty line and match exactly: "PASS?" or
    // "NOT PASS" or a verdict quoted mid-answer can never decide a run
    verdict = "UNRESOLVED";
  } else {
    verdict = exact.exec(last)[1];
  }

  const result = {
    id: task.id, attempt, token, verdict, exitCode,
    durationS: Math.round((Date.now() - started) / 1000),
    verdictFile: verdictPath, packet: packetPath,
    at: new Date().toISOString(),
  };
  writeFileSync(join(QUEUE, "results", `${task.id}-${attempt}.json`), JSON.stringify(result, null, 2));
  task.attempts = attempt;
  task.state = verdict === "PASS" ? "accepted" : "changes_requested";
  task.lastVerdict = verdict;
  writeFileSync(taskPath(task.id), JSON.stringify(task, null, 2));
  appendFileSync(join(QUEUE, "logs", "queue.log"), `${result.at} review ${task.id} #${attempt}: ${verdict}\n`);
  console.log(JSON.stringify(result, null, 2));
  process.exit(verdict === "PASS" ? 0 : 1);
}

if (cmd === "verdicts") {
  const id = arg("id");
  const dir = join(QUEUE, "verdicts");
  const files = readdirSync(dir).filter((f) => f.startsWith(`${id}-`)).sort();
  for (const f of files) {
    console.log(`\n=== ${f} ===`);
    console.log(readFileSync(join(dir, f), "utf8").trim().split("\n").slice(-12).join("\n"));
  }
  process.exit(0);
}

if (cmd === "status") {
  const tasks = readdirSync(join(QUEUE, "tasks")).map((f) => JSON.parse(readFileSync(join(QUEUE, "tasks", f), "utf8")));
  for (const t of tasks) console.log(`${t.id.padEnd(6)} ${String(t.state).padEnd(18)} attempts=${t.attempts ?? 0}  ${t.title}`);
  process.exit(0);
}

console.error("usage: enqueue | review | verdicts | status");
process.exit(2);
