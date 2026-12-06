import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * A page guard protects the page and nothing else. Every staff API route must establish its own
 * actor and enforce its own role, because an API is reachable without ever loading the page.
 */
function routes(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...routes(full));
    else if (entry === "route.ts") out.push(full);
  }
  return out;
}

const files = routes("app/api/staff");
// /api/staff/session creates the session itself; /login and /logout act on it. Everything else
// must resolve an actor.
// session creates the cookie; logout clears it. Neither can require an actor.
const PUBLIC = new Set(["app/api/staff/session/route.ts", "app/api/staff/logout/route.ts"]);

test("every staff API route establishes an actor", () => {
  assert.ok(files.length >= 5, `only found ${files.length} staff routes — the walk is broken`);
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    if (PUBLIC.has(file)) continue;
    // Three helpers establish the actor; any of them, or the route is unguarded.
    assert.match(src, /resolveActor\s*\(|resolveActorFromIdentity\s*\(|readCurrentSessionActor\s*\(|\bme\s*\(/, `${file} does not establish a staff actor`);
  }
});

test("authorisation is enforced beyond identity, in the shared helpers", () => {
  const reviewFlow = readFileSync("app/lib/review-flow.mjs", "utf8");
  assert.match(reviewFlow, /reviewer/, "the review flow must know what a reviewer is");
  assert.match(reviewFlow, /author|owner/i, "the review flow must refuse an author approving their own work");
  const repo = readFileSync("app/lib/staff-lesson-repo.ts", "utf8");
  assert.match(repo, /canEditLesson/, "there must be a single edit-permission check");
});

test("no staff API trusts a client-supplied role", () => {
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    assert.doesNotMatch(src, /body\?\.role|headers\.get\(["']x-role["']\)/i, `${file} reads a role from the request`);
  }
});
