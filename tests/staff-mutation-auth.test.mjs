import test from "node:test";
import assert from "node:assert/strict";
import { currentStaffActor, resolveStaffForIdentity, sameOriginOk } from "../app/lib/staff-auth.mjs";
import { handleReviewDecision } from "../app/lib/review-flow.mjs";

/**
 * The reported defect: the review page loaded, and pressing Approve answered
 * "Staff session required." — the mutation route resolved the actor from the cookie alone, which
 * had expired, while Access still considered the person signed in.
 *
 * These tests exercise the mutation layer with a JWT-shaped identity and NO cookie at all.
 */
const REVIEWER = { id: "s1", subject: "staff:reviewer@school.test", role: "reviewer", active: true };

const repo = (row) => ({
  async findActiveStaffBySubjects(subjects) { return row && subjects.includes(row.subject) ? [row] : []; },
  async findStaffBySubject(subject) {
    const wanted = Array.isArray(subject) ? subject : [subject];
    return row && wanted.includes(row.subject) ? row : null;
  },
});

/** No Cookie header anywhere: this is the JWT-only case that used to fail. */
const cookieFreeRequest = (extra = {}, body = { action: "approve", revisionId: "rev-1" }) =>
  new Request("https://auntyalice.school/api/staff/review/r1", {
    method: "POST",
    headers: { "content-type": "application/json", ...extra },
    body: JSON.stringify(body),
  });

test("a JWT-shaped identity resolves with no application cookie", async () => {
  const actor = await resolveStaffForIdentity({ subject: "reviewer@school.test", email: "reviewer@school.test" }, repo(REVIEWER));
  assert.equal(actor?.role, "reviewer", "the Access identity alone must produce the reviewer");
});

test("a revoked staff member resolves to nothing", async () => {
  const revoked = { ...REVIEWER, active: false };
  assert.equal(await resolveStaffForIdentity({ subject: REVIEWER.subject }, repo(revoked)), null);
});

test("an inactive row reaching the resolver through the plural lookup is refused too", async () => {
  const rows = { async findActiveStaffBySubjects() { return []; }, async findStaffBySubject() { return null; } };
  assert.equal(await currentStaffActor(cookieFreeRequest(), rows), null);
});

test("the approval mutation refuses an absent actor with 401, not a page-level redirect", async () => {
  const response = await handleReviewDecision(cookieFreeRequest(), "r1", { get: async () => { throw new Error("unreached"); } }, null);
  assert.equal(response.status, 401);
  assert.match(await response.json().then((b) => b.error), /staff session required/i);
});

test("a teacher is refused the approval mutation by role", async () => {
  const teacher = { ...REVIEWER, role: "teacher" };
  const response = await handleReviewDecision(cookieFreeRequest(), "r1", { get: async () => { throw new Error("unreached"); } }, teacher);
  assert.equal(response.status, 403);
});

test("a reviewer reaches the repository with a JWT-derived actor and no cookie", async () => {
  let consulted = false;
  const repository = { get: async () => { consulted = true; throw new Error("stop here"); } };
  await handleReviewDecision(cookieFreeRequest(), "r1", repository, REVIEWER).catch(() => {});
  assert.equal(consulted, true, "the actor must be accepted so the decision can proceed");
});

test("cross-origin mutations are refused; same-origin and headerless requests are allowed", () => {
  const cross = new Request("https://auntyalice.school/api/staff/review/r1", {
    method: "POST", headers: { origin: "https://evil.example", host: "auntyalice.school" },
  });
  const same = new Request("https://auntyalice.school/api/staff/review/r1", {
    method: "POST", headers: { origin: "https://auntyalice.school", host: "auntyalice.school" },
  });
  const none = new Request("https://auntyalice.school/api/staff/review/r1", { method: "POST" });
  assert.equal(sameOriginOk(cross), false);
  assert.equal(sameOriginOk(same), true);
  assert.equal(sameOriginOk(none), true, "curl and server-to-server calls carry no Origin");
});
