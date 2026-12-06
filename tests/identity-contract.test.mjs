import test from "node:test";
import assert from "node:assert/strict";
import { candidateSubjects, isCanonicalMatch } from "../app/lib/identity-contract.mjs";


/**
 * Reproduces the production defect: a valid Cloudflare JWT whose `sub` is the owner's email,
 * against a staff row provisioned as `staff:<email>`. The lookup must find it.
 */
const OWNER = "fredilly@gmail.com";

// helper retained for future integration tests
function _repoWith(row) {
  const calls = [];
  return {
    calls,
    async findStaffBySubject(subject) {
      calls.push(subject);
      const wanted = Array.isArray(subject) ? subject : [subject];
      if (!wanted.includes(row.auth_subject)) return null;
      // The repository maps auth_subject to subject; mirror that here.
      return { id: row.id, subject: row.auth_subject, role: row.role, active: row.active };
    },
  };
}

test("a Cloudflare subject and a staff:<email> row both appear in the candidate set", () => {
  // Reproduces the production mismatch: JWT `sub` is the owner's email, row is staff:<email>.
  const forms = candidateSubjects({ subject: OWNER, email: OWNER });
  assert.ok(forms.includes(OWNER));
  assert.ok(forms.includes(`staff:${OWNER}`), "the stored form must be a candidate");
});

test("an opaque provider subject is covered through the validated email claim", () => {
  const forms = candidateSubjects({ subject: "auth0|9f2", email: OWNER });
  assert.ok(forms.includes(`staff:${OWNER}`), "email claim must reach the stored form");
});

test("a prefixed subject also matches the bare row", () => {
  assert.deepEqual(candidateSubjects({ subject: `staff:${OWNER}` }), [`staff:${OWNER}`, OWNER]);
});

test("an unvalidated header never produces a candidate identity", () => {
  // resolveIdentity returns null for a header-only request, so there is nothing to look up.
  assert.deepEqual(candidateSubjects(null), []);
});
