import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { currentStaffActor, requireRole } from "../app/lib/staff-auth.mjs";
import { reviewRoles } from "../app/lib/review-flow.mjs";

/**
 * The production 403 had one cause: every staff page resolved the actor from the cookie session
 * only. That cookie lives fifteen minutes, so a reviewer who reopened the tab — or navigated
 * straight to /staff/review — was refused while Access still considered them signed in.
 *
 * These tests pin the resolution order and the three distinct outcomes.
 */
const reviewer = { id: "s1", subject: "staff:reviewer@school.test", role: "reviewer", active: true };

function repoWith(row) {
  return {
    async findStaffBySubject(subject) {
      const wanted = Array.isArray(subject) ? subject : [subject];
      return row && wanted.includes(row.subject) ? row : null;
    },
    async findActiveStaffBySubjects(subjects) {
      return row && subjects.includes(row.subject) ? [row] : [];
    },
  };
}

test("with no Access token and no cookie, there is no actor — the page must redirect, not 403", async () => {
  const request = { headers: new Headers() };
  assert.equal(await currentStaffActor(request, repoWith(reviewer)), null);
});

test("a forged identity header alone produces no actor", async () => {
  const request = { headers: new Headers({ "cf-access-authenticated-user-email": "reviewer@school.test" }) };
  assert.equal(await currentStaffActor(request, repoWith(reviewer)), null);
});

test("an authenticated non-reviewer is refused by role, not by identity", () => {
  const teacher = { ...reviewer, role: "teacher" };
  assert.equal(requireRole(teacher, reviewRoles), false, "teachers must not enter the review workspace");
  assert.equal(requireRole(reviewer, reviewRoles), true);
  assert.equal(requireRole({ ...reviewer, role: "admin" }, reviewRoles), true);
});

test("staff pages resolve from the Access-ready helper, never from the cookie alone", () => {
  const review = readFileSync("app/staff/review/review-context.tsx", "utf8");
  assert.match(review, /currentStaffActor/, "the review queue must use the shared resolver");
  assert.doesNotMatch(review, /readCurrentSessionActor/, "cookie-only resolution returns: it breaks direct navigation");
  assert.match(review, /redirect\("\/staff\/login"\)/, "an unauthenticated visitor must be sent to sign-in, not to a 403");
  assert.match(review, /forbidden\(\)/, "an authenticated non-reviewer must still be refused");

  for (const file of ["app/staff/page.tsx", "app/staff/curriculum/page.tsx"]) {
    const src = readFileSync(file, "utf8");
    assert.match(src, /currentStaffActor/, `${file} still resolves the cookie alone`);
    assert.doesNotMatch(src, /readCurrentSessionActor/, `${file} regressed to cookie-only`);
  }
});
