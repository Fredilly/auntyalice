import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * A subject with no approved lessons read as a broken page: "content in preparation" and nothing
 * else. The page must always tell a learner what they can do today.
 */
const src = readFileSync("app/learn/[exam]/[subject]/page.tsx", "utf8");

test("an empty subject page offers something to do", () => {
  for (const href of ["/learn/exam", "/learn/past-papers", "/learn/diagnostic"]) {
    assert.ok(src.includes(href), `the page does not link to ${href}`);
  }
});

test("it explains why the subject is thin, without pretending", () => {
  assert.match(src, /read by a teacher before it appears/i, "no explanation of the review gate");
  assert.doesNotMatch(src, /coming soon/i, "placeholder copy is back");
});

test("it still renders samples when a track has them", () => {
  assert.match(src, /lessons\.length > 0/, "the sample branch disappeared");
});
