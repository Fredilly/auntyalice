import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

/**
 * Integration tests against a real PostgreSQL database — the disposable service the CI
 * rehearsal job already provides. Unit tests with fake repositories cannot prove the
 * database refuses a self-approval; only the database can.
 *
 * Identities are synthetic and clearly labelled. No real staff, no production database.
 *
 *   INTEGRATION_DATABASE_URL=postgres://postgres:rehearsal@localhost:5432/rehearsal \
 *     node --test tests/integration/authorization.test.mjs
 */
const URL_ = process.env.INTEGRATION_DATABASE_URL;

const CHECKLIST = JSON.stringify({
  accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true,
});

let db;
let ids = {};

/** Run fn and return the error thrown, or null when it succeeded. */
async function errorFrom(fn) {
  try { await fn(); return null; } catch (error) { return error; }
}

test.before(async () => {
  if (!URL_) {
    // Skip cleanly so the unit-test job does not fail when no database is attached.
    return;
  }
  db = new pg.Client({ connectionString: URL_ });
  await db.connect();

  await db.query("drop schema if exists academy cascade");
  for (const file of ["001_publishing.sql", "002_publishing_security.sql", "003_past_papers.sql"]) {
    await db.query(readFileSync(`db/migrations/${file}`, "utf8"));
  }
  await db.query("alter table academy.lessons add column if not exists is_fixture boolean not null default false");

  ids = {
    author: randomUUID(),
    reviewer: randomUUID(),
    otherTeacher: randomUUID(),
    lesson: randomUUID(),
    revision: randomUUID(),
  };

  await db.query(
    `insert into academy.staff(id, auth_subject, role, active) values
       ($1,'synthetic.author','teacher',true),
       ($2,'synthetic.reviewer','reviewer',true),
       ($3,'synthetic.other-teacher','teacher',true)`,
    [ids.author, ids.reviewer, ids.otherTeacher],
  );
  await db.query("insert into academy.lessons(id, slug, owner_id) values ($1,'authz-specimen',$2)", [ids.lesson, ids.author]);
  await db.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,1,$3,$4)",
    [ids.revision, ids.lesson, ids.author, JSON.stringify({ title: "Specimen", questions: [] })],
  );
  await db.query(
    `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025','Specimen','https://www.waecnigeria.org/')`,
    [ids.revision],
  );
});

test.after(async () => {
  if (!db) return;
  await db.query("drop schema if exists academy cascade").catch(() => {});
  await db.end().catch(() => {});
});

const advance = (subject, action, checklist = CHECKLIST) =>
  db.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [
    subject, ids.revision, action, action === "approved" ? "reviewed" : "", checklist,
  ]);

test("author cannot approve their own work", async (t) => {
  if (!db) return t.skip("no INTEGRATION_DATABASE_URL");
  await advance("synthetic.author", "submitted");
  const error = await errorFrom(() => advance("synthetic.author", "approved"));
  assert.ok(error, "the database allowed an author to approve their own revision");
  assert.match(String(error.message), /independent reviewer|reviewer required/i);
});

test("a teacher who is not the reviewer cannot approve", async (t) => {
  if (!db) return t.skip("no INTEGRATION_DATABASE_URL");
  const error = await errorFrom(() => advance("synthetic.other-teacher", "approved"));
  assert.ok(error, "a non-reviewer was allowed to approve");
});

test("an unapproved revision cannot be published", async (t) => {
  if (!db) return t.skip("no INTEGRATION_DATABASE_URL");
  const error = await errorFrom(() => advance("synthetic.reviewer", "published"));
  assert.ok(error, "publishing succeeded without an approval");
});

test("an unpublished lesson does not leak into the public view", async (t) => {
  if (!db) return t.skip("no INTEGRATION_DATABASE_URL");
  const { rows } = await db.query("select 1 from academy.public_lessons where slug='authz-specimen'");
  assert.equal(rows.length, 0, "unpublished content is visible in public_lessons");
});

test("the real path still works: reviewer approves, then publishes", async (t) => {
  if (!db) return t.skip("no INTEGRATION_DATABASE_URL");
  await advance("synthetic.reviewer", "approved");
  await advance("synthetic.reviewer", "published");
  const { rows } = await db.query("select slug from academy.public_lessons where slug='authz-specimen'");
  assert.equal(rows.length, 1, "approved content did not reach the public view");
});

test("an approval without the five-item checklist is refused", async (t) => {
  if (!db) return t.skip("no INTEGRATION_DATABASE_URL");
  const lesson = randomUUID();
  const revision = randomUUID();
  await db.query("insert into academy.lessons(id, slug, owner_id) values ($1,'authz-second',$2)", [lesson, ids.author]);
  await db.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,1,$3,$4)",
    [revision, lesson, ids.author, JSON.stringify({ title: "Second", questions: [] })],
  );
  await db.query(
    `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025','Second','https://www.waecnigeria.org/')`,
    [revision],
  );
  await db.query("select academy.advance_review('synthetic.author',$1,'submitted','', $2::jsonb)", [revision, CHECKLIST]);
  const error = await errorFrom(() =>
    db.query("select academy.advance_review('synthetic.reviewer',$1,'approved','', '{}'::jsonb)", [revision]),
  );
  assert.ok(error, "an approval passed with an empty checklist");
});
