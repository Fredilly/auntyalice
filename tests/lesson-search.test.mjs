import test from "node:test";
import assert from "node:assert/strict";
import { readQuery, matchLessons } from "../app/lib/lesson-search.mjs";

const lessons = [
  { slug: "ratio-and-proportion", title: "Ratio and Proportion" },
  { slug: "sine-and-cosine-rules", title: "Sine and Cosine Rules" },
  { slug: "circle-theorems", title: "Circle Theorems", summary: "angle in a semicircle" },
];

test("a repeated q parameter does not crash and uses the first value", () => {
  assert.equal(readQuery(["sine", "ratio"]), "sine");
  assert.equal(readQuery(undefined), "");
  assert.equal(readQuery("  ratio  "), "ratio");
});

test("multi-word queries narrow rather than fail", () => {
  assert.equal(matchLessons(lessons, "sine rules").length, 1);
  assert.equal(matchLessons(lessons, "sine ratio").length, 0);
});

test("slug hyphens are searchable as spaces", () => {
  assert.equal(matchLessons(lessons, "proportion").length, 1);
});

test("an empty query returns everything", () => {
  assert.equal(matchLessons(lessons, "   ").length, 3);
});
