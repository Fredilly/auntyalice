import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { canonicalJson, planStaging, summarisePlan, verifyConnectionIdentity } from "../scripts/lib/staging-plan.mjs";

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

test("connection identity verification refuses same host, same role or same system", () => {
  const good = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@prod.example.neon.tech/neondb",
    devUrl: "postgresql://app_dev:secret@dev.example.neon.tech/neondb",
    prodIdentity: { db: "neondb", usr: "academy_app", system: "111", tables: ["academy.lessons"] },
    devIdentity: { db: "neondb", usr: "academy_app_dev", system: "222", tables: ["academy.lessons"] },
  });
  assert.deepEqual(good, []);

  const sameHost = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@same.example.neon.tech/neondb",
    devUrl: "postgresql://app_dev:secret@same.example.neon.tech/neondb",
    prodIdentity: { db: "neondb", usr: "academy_app", system: "111", tables: ["academy.lessons"] },
    devIdentity: { db: "neondb", usr: "academy_app_dev", system: "222", tables: ["academy.lessons"] },
  });
  assert.ok(sameHost.some((p) => /same database host/.test(p)));

  const sameRole = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@prod.example.neon.tech/neondb",
    devUrl: "postgresql://app_dev:secret@dev.example.neon.tech/neondb",
    prodIdentity: { db: "neondb", usr: "academy_app", system: "111", tables: ["academy.lessons"] },
    devIdentity: { db: "neondb", usr: "academy_app", system: "222", tables: ["academy.lessons"] },
  });
  assert.ok(sameRole.some((p) => /same database role/.test(p)));

  const sameSystem = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@prod.example.neon.tech/neondb",
    devUrl: "postgresql://app_dev:secret@dev.example.neon.tech/neondb",
    prodIdentity: { db: "neondb", usr: "academy_app", system: "111", tables: ["academy.lessons"] },
    devIdentity: { db: "neondb", usr: "academy_app_dev", system: "111", tables: ["academy.lessons"] },
  });
  assert.ok(sameSystem.some((p) => /same database system identifier/.test(p)));

  const wrongSchema = verifyConnectionIdentity({
    prodUrl: "postgresql://app:secret@prod.example.neon.tech/neondb",
    devUrl: "postgresql://app_dev:secret@dev.example.neon.tech/neondb",
    prodIdentity: { db: "neondb", usr: "academy_app", system: "111", tables: [] },
    devIdentity: { db: "neondb", usr: "academy_app_dev", system: "222", tables: ["academy.lessons"] },
  });
  assert.ok(wrongSchema.some((p) => /production is missing academy\.lessons/.test(p)));
});

test("publish mode skips unapproved lessons instead of failing, so one subject can publish alone", () => {
  const source = readFileSync(new URL("../scripts/publish-production-content.mjs", import.meta.url), "utf8");
  assert.match(source, /if \(!approved\) \{ console\.warn\("not approved yet:", item\.slug\); continue; \}/);
  assert.match(source, /--dry-run/);
  assert.match(source, /--stage/);
  assert.match(source, /--publish/);
  assert.match(source, /planStaging\(PUBLISH, devNow, prodNow\)/);
});
