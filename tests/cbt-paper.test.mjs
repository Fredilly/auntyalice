import test from "node:test";
import assert from "node:assert/strict";
import { paperKey, sanitizeSaved } from "../app/lib/cbt-paper.mjs";

const maths = [
  { id: "laws-of-indices:q1", options: ["a","b","c","d"] },
  { id: "ratio-and-proportion:q1", options: ["a","b","c","d"] },
];
const english = [
  { id: "english-main-idea:q1", options: ["a","b","c","d"] },
];

test("Mathematics and English get different storage keys", () => {
  assert.notEqual(paperKey("Mathematics", maths), paperKey("English Language", english));
});

test("the same paper is stable across renders, but a different question set is not", () => {
  assert.equal(paperKey("Mathematics", maths), paperKey("Mathematics", [...maths].reverse()));
  assert.notEqual(paperKey("Mathematics", maths), paperKey("Mathematics", [maths[0]]));
});

test("switching subject cannot resume the other paper's answers", () => {
  const saved = { answers: { "laws-of-indices:q1": 2 }, flags: ["laws-of-indices:q1"], index: 1, left: 400 };
  const restored = sanitizeSaved(saved, english, 1800);
  assert.deepEqual(restored.answers, {}, "answers from another paper must not survive");
  assert.deepEqual(restored.flags, []);
  assert.equal(restored.index, 0);
});

test("answers that refer to this paper survive, out-of-range choices do not", () => {
  const saved = { answers: { "laws-of-indices:q1": 1, "ratio-and-proportion:q1": 99 }, flags: [], index: 1, left: 300 };
  const restored = sanitizeSaved(saved, maths, 1800);
  assert.deepEqual(restored.answers, { "laws-of-indices:q1": 1 });
  assert.equal(restored.index, 1);
});

test("remaining time is preserved, and nonsense falls back to the full paper", () => {
  assert.equal(sanitizeSaved({ answers: {}, flags: [], index: 0, left: 412 }, maths, 1800).left, 412);
  assert.equal(sanitizeSaved({ answers: {}, flags: [], index: 0, left: 99999 }, maths, 1800).left, 1800);
  assert.equal(sanitizeSaved({ answers: {}, flags: [], index: 0, left: -5 }, maths, 1800).left, 1800);
  assert.equal(sanitizeSaved({}, maths, 1800).left, 1800);
});

test("an index past the end of the paper is reset", () => {
  assert.equal(sanitizeSaved({ answers: {}, flags: [], index: 7 }, english, 900).index, 0);
});

test("rewriting a question's options invalidates the saved paper", () => {
  const before = [{ id: "q1", prompt: "2+2?", options: ["3", "4"], answer: 1 }];
  const after = [{ id: "q1", prompt: "2+2?", options: ["4", "3"], answer: 0 }];
  assert.notEqual(paperKey("Mathematics", before), paperKey("Mathematics", after));
});

test("swapping two identical-looking prompts still separates the papers", () => {
  const a = [{ id: "q1", prompt: "same", options: ["x", "y"], answer: 0 }];
  const b = [{ id: "q2", prompt: "same", options: ["x", "y"], answer: 0 }];
  assert.notEqual(paperKey("Mathematics", a), paperKey("Mathematics", b));
});
