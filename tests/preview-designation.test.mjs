import test from "node:test";
import assert from "node:assert/strict";
import { previewQuestionBank } from "../app/lib/practice-paper.mjs";
import { previewLessons } from "../app/lib/preview-library.mjs";
import { isPublicDemo } from "../app/lib/preview-designation.mjs";

/** Unapproved content must not appear in a practice paper, a listing or a search result. */
test("practice papers contain only designated public demos", () => {
  const bank = previewQuestionBank();
  assert.ok(bank.length > 0, "the bank is empty — this assertion would be vacuous");
  const leaked = bank.filter((q) => !isPublicDemo(q.slug));
  assert.deepEqual(leaked.map((q) => q.slug).slice(0, 5), [], "unapproved lessons reached the question bank");
});

test("submitted lessons exist that are deliberately not public", () => {
  const withheld = previewLessons.filter((l) => !isPublicDemo(l.slug));
  assert.ok(withheld.length > 0, "every preview lesson is public — the designation is doing nothing");
  assert.ok(withheld.some((l) => l.slug === "coordinate-geometry"), "Batch A lesson unexpectedly public");
});
