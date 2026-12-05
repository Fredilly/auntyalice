import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * Worked-example titles shipped literal TeX for weeks: "Find the midpoint of $A(1, 2)$…".
 * The heading rendered block.title as text while paragraphs went through the maths renderer.
 */
test("worked-example titles are rendered as prose, not raw text", () => {
  const src = readFileSync("app/components/lesson-experience.tsx", "utf8");
  assert.match(src, /<h3 className="lx-worked-title"><Prose text=\{block\.title\} \/><\/h3>/,
    "worked-example title no longer goes through <Prose>, so inline maths will ship as literal TeX");
  assert.doesNotMatch(src, /<h3>\{block\.title\}<\/h3>/, "raw title rendering has returned");
});

test("the heading keeps its inline styling for the paragraph Prose emits", () => {
  const css = readFileSync("app/globals.css", "utf8");
  assert.match(css, /\.lx-worked-title p\s*\{[^}]*display:\s*inline/, "no inline style for the title paragraph");
});
