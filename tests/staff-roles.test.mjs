import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/** Roles are the whole authorisation model; the set must not drift between modules. */
test("the role set is identical everywhere it is declared", () => {
  const auth = readFileSync("app/lib/staff-auth.mjs", "utf8");
  assert.match(auth, /\["teacher", "reviewer", "admin"\]/, "staff-auth role list changed");
  const script = readFileSync("scripts/promote-staff.mjs", "utf8");
  assert.match(script, /\["teacher", "reviewer", "admin"\]/, "the provisioning script must accept the same roles");
});

test("a teacher cannot review, and an admin can", () => {
  const repo = readFileSync("app/lib/staff-lesson-repo.ts", "utf8");
  assert.match(repo, /actor\.role === "teacher"\) throw new LessonWriteError\(403/, "teachers must be refused the review queue");
  const publishing = readFileSync("app/lib/publishing.mjs", "utf8");
  assert.match(publishing, /role === "reviewer" \|\| actor\.role === "admin"/, "admins must be able to approve");
});

test("Access identifiers are pinned in the deployment manifest", () => {
  const wrangler = readFileSync("wrangler.jsonc", "utf8");
  assert.match(wrangler, /CF_ACCESS_TEAM_DOMAIN/, "team domain must survive a deploy");
  assert.match(wrangler, /CF_ACCESS_AUD/, "audience tag must survive a deploy");
});
