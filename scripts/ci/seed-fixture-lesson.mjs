/**
 * CI fixture bootstrap for the 360px browser gate.
 *
 * Applies nothing destructive: it assumes migrations have already run against the
 * disposable CI database, then publishes one lesson through the real review flow using
 * clearly synthetic staff. This exists so the browser gate runs in CI against a real
 * rendered page instead of being skipped for want of content.
 *
 *   CI_FIXTURE=1 DATABASE_URL=postgres://... node scripts/ci/seed-fixture-lesson.mjs
 */
import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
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

const c = new pg.Client({ connectionString: url });
await c.connect();

// synthetic identities, obviously not real people
const teacher = randomUUID();
const reviewer = randomUUID();
await c.query(
  `insert into academy.staff(id, auth_subject, role, active) values
     ($1,'ci.synthetic.teacher','teacher',true), ($2,'ci.synthetic.reviewer','reviewer',true)
   on conflict (auth_subject) do nothing`,
  [teacher, reviewer],
);

const lesson = randomUUID();
const revision = randomUUID();
const practice = lawsOfIndicesBlocks.find((b) => b.type === "practice");

await c.query("begin");
await c.query("insert into academy.lessons(id, slug, owner_id) values ($1,$2,$3)", [lesson, lawsOfIndicesMeta.slug, teacher]);
await c.query(
  "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,1,$3,$4)",
  [revision, lesson, teacher, JSON.stringify({
    title: lawsOfIndicesMeta.title, slug: lawsOfIndicesMeta.slug, examTracks: ["waec"], videoId: null,
    notes: "CI fixture", questions: practice.questions, blocks: lawsOfIndicesBlocks,
  })],
);
await c.query(
  `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
   values ($1,'waec','2021-2025','CI fixture','https://www.waecnigeria.org/')`,
  [revision],
);
for (const action of ["submitted", "approved", "published"]) {
  await c.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [
    action === "submitted" ? "ci.synthetic.teacher" : "ci.synthetic.reviewer",
    revision, action, action === "approved" ? "ci fixture" : "", CHECKLIST,
  ]);
}
await c.query("commit");

const count = (await c.query("select count(*)::int n from academy.public_lessons")).rows[0].n;
console.log(`CI fixture published: ${lawsOfIndicesMeta.slug} (${count} public lesson(s))`);
if (count < 1) { console.error("fixture did not publish"); process.exit(1); }

await c.end();
