import test from "node:test";
import assert from "node:assert/strict";
import { candidateSubjects, isCanonicalMatch } from "../app/lib/identity-contract.mjs";
import { resolveStaffForIdentity } from "../app/lib/staff-auth.mjs";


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

test("staff lookup resolves a prefixed email row and preserves its stored subject", async () => {
  const row = { id: "owner-1", auth_subject: `staff:${OWNER}`, role: "admin", active: true };
  const repo = _repoWith(row);
  const resolved = await resolveStaffForIdentity({ subject: OWNER, email: OWNER }, repo);
  assert.deepEqual(resolved, { id: "owner-1", subject: row.auth_subject, role: "admin", active: true });
  assert.deepEqual(repo.calls, [OWNER, `staff:${OWNER}`]);
});

test("opaque provider subject can resolve via verified email claim", async () => {
  const row = { id: "reviewer-1", auth_subject: `staff:${OWNER}`, role: "reviewer", active: true };
  const repo = _repoWith(row);
  const resolved = await resolveStaffForIdentity({ subject: "auth0|9f2", email: OWNER }, repo);
  assert.equal(resolved?.subject, row.auth_subject);
  assert.deepEqual(repo.calls, ["auth0|9f2", "staff:auth0|9f2", OWNER, `staff:${OWNER}`]);
});

test("exact matches keep one lookup and a revoked row cannot fall through", async () => {
  const identity = { subject: OWNER, email: OWNER };
  const exact = _repoWith({ id: "exact", auth_subject: OWNER, role: "teacher", active: true });
  assert.equal((await resolveStaffForIdentity(identity, exact))?.id, "exact");
  assert.deepEqual(exact.calls, [OWNER]);

  const revoked = _repoWith({ id: "revoked", auth_subject: OWNER, role: "admin", active: false });
  assert.equal(await resolveStaffForIdentity(identity, revoked), null);
  assert.deepEqual(revoked.calls, [OWNER]);
});

test("unverified identity never queries staff, and mismatched rows fail closed", async () => {
  const absent = _repoWith({ id: "row", auth_subject: OWNER, role: "admin", active: true });
  assert.equal(await resolveStaffForIdentity(null, absent), null);
  assert.deepEqual(absent.calls, []);

  const calls = [];
  const wrong = { findStaffBySubject: async subject => {
    calls.push(subject);
    return { id: "wrong", subject: "unrelated", role: "admin", active: true };
  } };
  assert.equal(await resolveStaffForIdentity({ subject: OWNER }, wrong), null);
  assert.deepEqual(calls, [OWNER]);
});
