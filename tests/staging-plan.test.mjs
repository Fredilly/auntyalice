import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { NEON_ENDPOINTS, canonicalJson, neonEndpointOf, planStaging, staffGateProblems, summarisePlan, summariseStaff, verifyConnectionIdentity } from "../scripts/lib/staging-plan.mjs";

const candidates = [
  { subject: "mathematics", slug: "laws-of-indices" },
  { subject: "physics", slug: "physics-atomic" },
  { subject: "physics", slug: "physics-waves" },
  { subject: "chemistry", slug: "chemistry-organic" },
];
const content = (slug) => ({ title: slug, blocks: [{ type: "section", heading: "h" }] });
const dev = Object.fromEntries(candidates.map((c) => [c.slug, { content: content(c.slug), state: "submitted" }]));

test("canonical JSON ignores key order so idempotency is not defeated by reordering", () => {
  assert.equal(canonicalJson({ b: 1, a: { d: 2, c: 3 } }), canonicalJson({ a: { c: 3, d: 2 }, b: 1 }));
  assert.notEqual(canonicalJson({ a: 1 }), canonicalJson({ a: 2 }));
});

test("dry-run planner stages only the lessons absent from production and preserves published content", () => {
  const prod = {
    "laws-of-indices": { content: { old: true }, state: "published", version: 1 },
    "physics-atomic": { content: content("physics-atomic"), state: "submitted", version: 1 },
  };
  const actions = planStaging(candidates, dev, prod);
  const summary = summarisePlan(actions);
  assert.deepEqual(summary, { "preserve-published": 1, "already-staged": 1, stage: 2 });
  assert.deepEqual(actions.filter((a) => a.action === "stage").map((a) => a.slug), ["physics-waves", "chemistry-organic"]);
});

test("staging is idempotent: planning again against the staged state produces no writes", () => {
  const prod = {};
  const first = planStaging(candidates, dev, prod);
  assert.equal(summarisePlan(first).stage, 4);
  for (const item of first) prod[item.slug] = { content: content(item.slug), state: "submitted", version: 1 };
  const second = planStaging(candidates, dev, prod);
  assert.equal(summarisePlan(second)["already-staged"], 4);
  assert.equal(summarisePlan(second).stage ?? 0, 0);
  assert.equal(summarisePlan(second).restage ?? 0, 0);
});

test("changed content is restaged, but an approved or published revision is never touched", () => {
  const prod = {
    "physics-atomic": { content: { old: true }, state: "submitted", version: 1 },
    "physics-waves": { content: content("physics-waves"), state: "approved", version: 1 },
    "chemistry-organic": { content: { old: true }, state: "published", version: 2 },
  };
  const actions = Object.fromEntries(planStaging(candidates, dev, prod).map((a) => [a.slug, a.action]));
  assert.equal(actions["physics-atomic"], "restage");
  assert.equal(actions["physics-waves"], "preserve-approved");
  assert.equal(actions["chemistry-organic"], "preserve-published");
  assert.equal(actions["laws-of-indices"], "stage");
});

test("a candidate with no dev source is reported, never invented", () => {
  const partialDev = { "physics-atomic": { content: content("physics-atomic"), state: "draft" } };
  const actions = planStaging(candidates, partialDev, {});
  assert.equal(summarisePlan(actions)["no-source"], 4);
});

test("the 142 remaining mapped lessons plan to stage when one is already published", () => {
  const many = Array.from({ length: 143 }, (_, i) => ({ subject: "mathematics", slug: `lesson-${i}` }));
  const manyDev = Object.fromEntries(many.map((m) => [m.slug, { content: { slug: m.slug }, state: "submitted" }]));
  const prod = { "lesson-0": { content: { older: true }, state: "published", version: 1 } };
  const summary = summarisePlan(planStaging(many, manyDev, prod));
  assert.deepEqual(summary, { "preserve-published": 1, stage: 142 });
});

const PROD_URL = "postgresql://academy_app:secret@ep-steep-wave-bewhdhwc-pooler.c-2.us-east-2.aws.neon.tech/neondb";
const DEV_URL = "postgresql://academy_app_dev:secret@ep-curly-term-bev67zfn-pooler.c-9.us-east-2.aws.neon.tech/neondb";
// Neon production and development branches share one PostgreSQL cluster and system identifier.
const SHARED_SYSTEM = "7711955725371589550";
const prodIdentity = { db: "neondb", usr: "academy_app", system: SHARED_SYSTEM, tables: ["academy.lessons"] };
const devIdentity = { db: "neondb", usr: "academy_app_dev", system: SHARED_SYSTEM, tables: ["academy.lessons"] };

test("exact Neon endpoint-to-branch mapping passes even when both branches share a system identifier", () => {
  assert.deepEqual(verifyConnectionIdentity({ prodUrl: PROD_URL, devUrl: DEV_URL, prodIdentity, devIdentity }), []);
  assert.equal(prodIdentity.system, devIdentity.system, "the fixture must model the shared cluster");
});

test("swapped environments are refused", () => {
  const swapped = verifyConnectionIdentity({ prodUrl: DEV_URL, devUrl: PROD_URL, prodIdentity, devIdentity });
  assert.ok(swapped.some((p) => /DATABASE_URL points at the development Neon endpoint ep-curly-term-bev67zfn/.test(p)), swapped.join("; "));
  assert.ok(swapped.some((p) => /DEV_DATABASE_URL points at the production Neon endpoint ep-steep-wave-bewhdhwc/.test(p)), swapped.join("; "));
});

test("incorrect or lookalike endpoints are refused", () => {
  const wrongProd = verifyConnectionIdentity({
    prodUrl: DEV_URL.replace("ep-curly-term-bev67zfn", "ep-some-other-branch"), devUrl: DEV_URL, prodIdentity, devIdentity,
  });
  assert.ok(wrongProd.some((p) => /DATABASE_URL endpoint is ep-some-other-branch/.test(p) && /expected production endpoint ep-steep-wave-bewhdhwc/.test(p)), wrongProd.join("; "));

  const wrongDev = verifyConnectionIdentity({
    prodUrl: PROD_URL, devUrl: DEV_URL.replace("ep-curly-term-bev67zfn", "ep-some-other-branch"), prodIdentity, devIdentity,
  });
  assert.ok(wrongDev.some((p) => /DEV_DATABASE_URL endpoint is ep-some-other-branch/ && /expected development endpoint ep-curly-term-bev67zfn/.test(p)), wrongDev.join("; "));

  const lookalike = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@ep-steep-wave-bewhdhwc-extra.c-2.us-east-2.aws.neon.tech/neondb",
    devUrl: DEV_URL, prodIdentity, devIdentity,
  });
  assert.ok(lookalike.some((p) => /DATABASE_URL endpoint is .*expected production endpoint ep-steep-wave-bewhdhwc/.test(p)), lookalike.join("; "));

  const notNeon = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@prod.example.com/neondb", devUrl: DEV_URL, prodIdentity, devIdentity,
  });
  assert.ok(notNeon.some((p) => /DATABASE_URL endpoint is not a Neon endpoint/.test(p)), notNeon.join("; "));
});

test("same role, wrong schema and contradictory branch reports still fail", () => {
  const sameRole = verifyConnectionIdentity({
    prodUrl: PROD_URL, devUrl: DEV_URL, prodIdentity,
    devIdentity: { ...devIdentity, usr: "academy_app" },
  });
  assert.ok(sameRole.some((p) => /same database role/.test(p)), sameRole.join("; "));

  const wrongSchema = verifyConnectionIdentity({
    prodUrl: PROD_URL, devUrl: DEV_URL,
    prodIdentity: { ...prodIdentity, tables: [] }, devIdentity,
  });
  assert.ok(wrongSchema.some((p) => /production is missing academy\.lessons/.test(p)), wrongSchema.join("; "));

  const wrongBranch = verifyConnectionIdentity({
    prodUrl: PROD_URL, devUrl: DEV_URL,
    prodIdentity: { ...prodIdentity, branch: "br-lucky-cloud-be62md6i" }, devIdentity,
  });
  assert.ok(wrongBranch.some((p) => /production server reports branch br-lucky-cloud-be62md6i/.test(p)), wrongBranch.join("; "));
});

test("publish mode skips unapproved lessons instead of failing, so one subject can publish alone", () => {
  const source = readFileSync(new URL("../scripts/publish-production-content.mjs", import.meta.url), "utf8");
  assert.match(source, /if \(!approved\) \{ console\.warn\("not approved yet:", item\.slug\); continue; \}/);
  assert.match(source, /--dry-run/);
  assert.match(source, /--stage/);
  assert.match(source, /--publish/);
  assert.match(source, /planStaging\(PUBLISH, devNow, prodNow\)/);
});

test("neonEndpointOf extracts the endpoint id from pooled and direct hosts only", () => {
  assert.equal(neonEndpointOf(PROD_URL), "ep-steep-wave-bewhdhwc");
  assert.equal(neonEndpointOf("postgresql://u:p@ep-steep-wave-bewhdhwc.c-2.us-east-2.aws.neon.tech/neondb"), "ep-steep-wave-bewhdhwc");
  assert.equal(neonEndpointOf(DEV_URL), NEON_ENDPOINTS.development.endpoint);
  assert.equal(neonEndpointOf("postgresql://u:p@ep-steep-wave-bewhdhwc-evil.neon.tech/neondb"), "");
  assert.equal(neonEndpointOf("postgresql://u:p@ep-steep-wave-bewhdhwc.neon.tech.evil.com/neondb"), "");
  assert.equal(neonEndpointOf("not a url"), "");
});

test("staff gates: dry-run needs no active staff; staging needs an active teacher; admins cannot submit", () => {
  const none = summariseStaff([{ role: "admin", active: true }, { role: "teacher", active: false }]);
  assert.deepEqual(none, { activeTeachers: 0, activeReviewers: 0, activeAdmins: 1, inactiveTeachers: 1, inactiveReviewers: 0, inactiveAdmins: 0 });
  assert.deepEqual(staffGateProblems("dry-run", none), []);
  assert.ok(staffGateProblems("stage", none).some((p) => /no active teacher/.test(p)));
  assert.ok(staffGateProblems("stage", none).some((p) => /must not be re-activated or duplicated without the owner deciding/.test(p)));

  const teacherOnly = summariseStaff([{ role: "teacher", active: true }, { role: "admin", active: true }]);
  assert.deepEqual(staffGateProblems("stage", teacherOnly), []);

  // Publishing is gated per lesson by the approval query, not by this pre-check.
  assert.deepEqual(staffGateProblems("publish", none), []);
});

test("publish accepts approvals from an independent admin as well as a reviewer", () => {
  const source = readFileSync(new URL("../scripts/publish-production-content.mjs", import.meta.url), "utf8");
  assert.match(source, /s\.role IN \('reviewer','admin'\)/);
  assert.match(source, /s\.id<>r\.author_id and s\.id<>l\.owner_id/);
  // dry-run must be runnable on a production database with no active staff
  assert.doesNotMatch(source, /if \(!teacher \|\| !reviewer\) fail\("production needs one active teacher and one active reviewer/);
  assert.match(source, /staffGateProblems\(MODE, staff\)/);
});

test("reconciliation reports the provisioning shape of staff rows without printing identities", () => {
  const source = readFileSync(new URL("../scripts/reconcile-content.mjs", import.meta.url), "utf8");
  assert.match(source, /staff-prefixed/);
  assert.match(source, /'bare'/);
  assert.match(source, /lessons_owned/);
  assert.match(source, /revisions_authored/);
  assert.doesNotMatch(source, /console\.log\(.*auth_subject/);
});
