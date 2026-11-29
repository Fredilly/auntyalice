/**
 * CI fixture bootstrap — publishes every authored lesson into a disposable database so the
 * 360px gate covers the whole curriculum, not one sample.
 *
 * Lesson content lives in the batch seed scripts (which talk to a database as soon as they
 * are imported) and in app/lib/lesson-v2-content.mjs. Rather than executing those scripts,
 * this extracts their LESSONS array literal — pure data — so no database connection, no
 * staff lookup and no staging happens here.
 *
 *   CI_FIXTURE=1 DATABASE_URL=postgres://... node scripts/ci/seed-fixtures.mjs
 */
import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import pg from "pg";
import { lawsOfIndicesBlocks, lawsOfIndicesMeta } from "../../app/lib/lesson-v2-content.mjs";

if (process.env.CI_FIXTURE !== "1") {
  console.error("REFUSING: set CI_FIXTURE=1 — this seeds a disposable CI database only");
  process.exit(1);
}
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is required"); process.exit(1); }
if (!/localhost|127\.0\.0\.1/.test(url)) {
  console.error("REFUSING: CI fixtures may only target localhost");
  process.exit(1);
}

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

/** Pull the LESSONS literal out of a seed script without running it. */
function extractLessons(file) {
  const src = readFileSync(file, "utf8");
  const marker = "const LESSONS = [";
  const start = src.indexOf(marker);
  if (start === -1) return [];
  const from = start + marker.length - 1;
  let depth = 0;
  let quote = null;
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
        // lesson blocks reference top-level SVG constants (PARALLEL_LINES etc.), so the
        // whole prefix up to the end of the array is evaluated, minus its import lines
        const prefix = src.slice(0, i + 1).replace(/^import .*$/gm, "");
        return new Function(`${prefix}\nreturn LESSONS;`)();
      }
    }
  }
  throw new Error(`unterminated LESSONS array in ${file}`);
}

const lessons = [];
for (const file of readdirSync("scripts").filter((f) => /^seed-waec-maths-batch\d+\.mjs$/.test(f)).sort()) {
  lessons.push(...extractLessons(`scripts/${file}`));
}
lessons.push({
  slug: lawsOfIndicesMeta.slug,
  title: lawsOfIndicesMeta.title,
  examTracks: lawsOfIndicesMeta.examTracks ?? ["waec"],
  blocks: lawsOfIndicesBlocks,
});

const seen = new Set();
const unique = lessons.filter((l) => (seen.has(l.slug) ? false : (seen.add(l.slug), true)));

const c = new pg.Client({ connectionString: url });
await c.connect();

const teacher = randomUUID();
const reviewer = randomUUID();
await c.query(
  `insert into academy.staff(id, auth_subject, role, active) values
     ($1,'ci.synthetic.teacher','teacher',true), ($2,'ci.synthetic.reviewer','reviewer',true)
   on conflict (auth_subject) do nothing`,
  [teacher, reviewer],
);

for (const lesson of unique) {
  const practice = lesson.blocks.find((b) => b.type === "practice");
  if (!practice) { console.error(`REFUSING: ${lesson.slug} has no practice block`); process.exit(1); }

  const lessonId = randomUUID();
  const revision = randomUUID();
  await c.query("begin");
  await c.query("insert into academy.lessons(id, slug, owner_id) values ($1,$2,$3)", [lessonId, lesson.slug, teacher]);
  await c.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,1,$3,$4)",
    [revision, lessonId, teacher, JSON.stringify({
      title: lesson.title, slug: lesson.slug, examTracks: lesson.examTracks, videoId: null,
      notes: "CI fixture", questions: practice.questions, blocks: lesson.blocks,
    })],
  );
  await c.query(
    `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025',$2,'https://www.waecnigeria.org/')`,
    [revision, lesson.title],
  );
  for (const action of ["submitted", "approved", "published"]) {
    await c.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [
      action === "submitted" ? "ci.synthetic.teacher" : "ci.synthetic.reviewer",
      revision, action, action === "approved" ? "ci fixture" : "", CHECKLIST,
    ]);
  }
  await c.query("commit");
}

const publicCount = (await c.query("select count(*)::int n from academy.public_lessons")).rows[0].n;
console.log(`CI fixtures published: ${publicCount} lesson(s): ${unique.map((l) => l.slug).join(", ")}`);
if (publicCount !== unique.length) {
  console.error(`published ${publicCount} but authored ${unique.length}`);
  process.exit(1);
}

await c.end();
