#!/usr/bin/env node
/**
 * Rebalance answer positions in existing lessons, then republish the affected revisions.
 *
 * The fix is a permutation of each question's options — the correct *text* stays correct,
 * only its position changes — so no answer key is rewritten by hand and no content drifts.
 *
 *   SEED_TARGET=development node scripts/rebalance-answers.mjs --dry
 *   SEED_TARGET=development node scripts/rebalance-answers.mjs
 */
import { readFileSync, readdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });
const dry = process.argv.includes("--dry");

if (process.env.SEED_TARGET !== "development") {
  console.error("REFUSING: set SEED_TARGET=development");
  process.exit(1);
}

/** Evaluate a seed script's LESSONS without running its database code. */
function lessonsIn(file) {
  const src = readFileSync(file, "utf8");
  const marker = "const LESSONS = [";
  const start = src.indexOf(marker);
  if (start === -1) return [];
  const from = start + marker.length - 1;
  let depth = 0, quote = null;
  for (let i = from; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === "\\") { i++; continue; }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) {
        const prefix = src.slice(0, i + 1).replace(/^import .*$/gm, "");
        return new Function(`${prefix}\nreturn LESSONS;`)();
      }
    }
  }
  throw new Error(`unterminated LESSONS in ${file}`);
}

/** Move the correct option to a target position by swapping it with whatever is there. */
function moveAnswer(q, target) {
  const options = [...q.options];
  const [correct] = options.splice(q.answer, 1);
  options.splice(target, 0, correct);
  return { ...q, options, answer: target };
}

/** Spread positions as evenly as the number of questions allows. */
function rebalance(questions) {
  const n = questions.length;
  const order = Array.from({ length: n }, (_, i) => i % 4);
  return questions.map((q, i) => (order[i] === q.answer ? q : moveAnswer(q, order[i])));
}

function isDegenerate(questions) {
  const counts = {};
  for (const q of questions) counts[q.answer] = (counts[q.answer] ?? 0) + 1;
  const top = Math.max(...Object.values(counts));
  return top > Math.max(2, Math.floor(questions.length * 0.6));
}

const files = readdirSync("scripts").filter((f) => /^seed-waec-(maths|english)-batch\d+\.mjs$/.test(f));
const targets = [];
for (const f of files) {
  for (const lesson of lessonsIn(`scripts/${f}`)) {
    const practice = lesson.blocks.find((b) => b.type === "practice");
    if (!practice || !isDegenerate(practice.questions)) continue;
    const fixed = rebalance(practice.questions);
    lesson.blocks = lesson.blocks.map((b) => (b.type === "practice" ? { ...b, questions: fixed } : b));
    targets.push({ slug: lesson.slug, questions: fixed, blocks: lesson.blocks, title: lesson.title, examTracks: lesson.examTracks });
  }
}

console.log("rebalancing:", targets.map((t) => t.slug).join(", ") || "(none)");
if (dry || targets.length === 0) process.exit(0);

const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8")
  .split("\n").find((x) => x.startsWith("DATABASE_URL="));
const url = process.env.DATABASE_URL || line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();

const devStaff = (await c.query("select count(*)::int n from academy.staff where auth_subject like 'dev:%'")).rows[0].n;
if (!devStaff) { console.error("REFUSING: not the development database"); process.exit(1); }

const teacher = (await c.query("select id, auth_subject from academy.staff where role='teacher' and active limit 1")).rows[0];

for (const t of targets) {
  const lesson = (await c.query("select id from academy.lessons where slug=$1", [t.slug])).rows[0];
  if (!lesson) { console.log("skip (no lesson):", t.slug); continue; }
  const version = (await c.query("select coalesce(max(version),0)+1 v from academy.revisions where lesson_id=$1", [lesson.id])).rows[0].v;
  const revisionId = randomUUID();

  await c.query("begin");
  await c.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,$3,$4,$5)",
    [revisionId, lesson.id, version, teacher.id, JSON.stringify({
      title: t.title, slug: t.slug, examTracks: t.examTracks, videoId: null,
      notes: "Answer positions rebalanced; correct answers unchanged.",
      questions: t.questions, blocks: t.blocks,
    })],
  );
  await c.query(
    `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025',$2,'https://www.waecnigeria.org/')`,
    [revisionId, t.title],
  );
  for (const action of ["submitted", "approved", "published"]) {
    await c.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [
      action === "submitted" ? teacher.auth_subject : "dev:reviewer@auntyalice.test",
      revisionId, action, action === "approved" ? "rebalance" : "", CHECKLIST,
    ]);
  }
  await c.query("commit");
  console.log("republished:", t.slug, "v" + version, t.questions.map((q) => q.answer).join(","));
}

await c.end();
