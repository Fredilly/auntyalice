import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

/**
 * The coverage tracker must never drift from reality. Twice it has: slugs stayed null
 * after a lesson shipped, so coverage under-reported and the next batch aimed at a topic
 * already done. This asserts, in CI, that every lesson slug in any seed script is
 * registered in the syllabus list, and that no syllabus slug is claimed twice.
 */
const tracker = readFileSync("scripts/syllabus-coverage.mjs", "utf8");

const syllabusSlugs = [...tracker.matchAll(/slug:\s*(?:"([a-z0-9-]+)"|null)/g)]
  .map((m) => (m[1] === undefined ? null : m[1]));

// lessons come from batch seed scripts and from the original authored content module
const sources = [
  ...readdirSync("scripts").filter((f) => /^seed-waec-maths-batch\d+\.mjs$/.test(f)).map((f) => `scripts/${f}`),
  "app/lib/lesson-v2-content.mjs",
];
const lessonSlugs = new Set();
for (const file of sources) {
  const source = readFileSync(file, "utf8");
  // indentation differs between seed scripts; any `slug: "..."` key is a lesson slug
  for (const m of source.matchAll(/^\s+slug:\s*"([a-z0-9-]+)"/gm)) lessonSlugs.add(m[1]);
}

test("every lesson shipped in a seed script is registered in the syllabus tracker", () => {
  const unregistered = [...lessonSlugs].filter((slug) => !syllabusSlugs.includes(slug));
  assert.deepEqual(unregistered, [], `tracker does not know about: ${unregistered.join(", ")}`);
});

test("no syllabus topic claims a slug that no lesson provides", () => {
  const phantom = [...new Set(syllabusSlugs.filter(Boolean))].filter((slug) => !lessonSlugs.has(slug));
  assert.deepEqual(phantom, [], `syllabus claims lessons that do not exist: ${phantom.join(", ")}`);
});

test("the syllabus list has no duplicate topic rows", () => {
  const rows = [...tracker.matchAll(/topic:\s*"([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  const dupes = rows.filter((t) => (seen.has(t) ? true : (seen.add(t), false)));
  assert.deepEqual(dupes, [], `duplicate topics: ${dupes.join(", ")}`);
});
