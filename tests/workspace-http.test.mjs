import assert from "node:assert/strict";
import { test } from "node:test";
import { queryDatabase } from "../app/lib/db.mjs";
import { listLessonRecords, listReviewQueue, transitionLesson } from "../app/lib/lesson-storage.mjs";

test("Neon HTTP preserves typed PostgreSQL results and never follows redirects", async t => {
  const previous = process.env.DATABASE_URL;
  process.env.DATABASE_URL = "postgresql://test:secret@ep-test-pooler.us-east-2.aws.neon.tech/neondb";
  t.after(() => { if (previous === undefined) delete process.env.DATABASE_URL; else process.env.DATABASE_URL = previous; });
  const calls = [];
  let result = { fields: [
    { name: "content", dataTypeID: 3802 }, { name: "submitted_at", dataTypeID: 1184 },
    { name: "mapped_exams", dataTypeID: 1009 }, { name: "version", dataTypeID: 23 },
  ], rows: [['{"title":"Test"}', "2026-12-06 00:00:00+00", "{waec,neco}", "1"]], rowCount: 1 };
  let redirect = false;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return redirect ? new Response(null, { status: 302, headers: { Location: "https://other.example" } }) : Response.json(result);
  });
  const actor = { id: "765af186-1a57-4170-9439-3ba9c5df6fab", role: "admin" };
  const records = await listLessonRecords(actor);
  assert.deepEqual(records[0].content, { title: "Test" });
  assert.equal(records[0].submitted_at.toISOString(), "2026-12-06T00:00:00.000Z");
  assert.deepEqual(records[0].mapped_exams, ["waec","neco"]);
  assert.equal(records[0].version, 1);
  assert.deepEqual(calls[0].body.params, [actor.id, "admin", null]);
  assert.match(calls[0].body.query, /academy.staff WHERE id = \$1 AND role = \$2 AND active/);
  assert.equal(calls[0].url, "https://api.us-east-2.aws.neon.tech/sql");
  assert.equal(calls[0].init.redirect, "manual");
  await assert.rejects(listLessonRecords(null), /active staff session/);
  await listReviewQueue(actor.id, actor.role);
  assert.deepEqual(calls[1].body.params, [actor.id, "admin"]);
  assert.match(calls[1].body.query, /submitted.*approved/);
  result = { fields: [{ name: "state", dataTypeID: 25 }], rows: [["approved"]], rowCount: 1 };
  const checklist = { accuracy: true };
  assert.equal(await transitionLesson({ revisionId: "revision", actorId: actor.id, action: "approved", checklist }), "approved");
  assert.match(calls[2].body.query, /academy.advance_review/);
  assert.equal(calls[2].body.params[4], JSON.stringify(checklist));
  redirect = true;
  await assert.rejects(queryDatabase("SELECT 1"), /Database query unavailable/);
});
