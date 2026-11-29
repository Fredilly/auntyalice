import test from "node:test";
import assert from "node:assert/strict";
import { scorePaper, clockState } from "../app/lib/cbt-score.mjs";

const q = (id, slug, answer) => ({ id, slug, lesson: slug, answer, prompt: id, options: ["a","b","c","d"] });

const paper = [
  q("1", "laws-of-indices", 0), q("2", "laws-of-indices", 1),
  q("3", "probability", 2),     q("4", "probability", 3),
  q("5", "bearings", 0),
];

test("perfect score", () => {
  const r = scorePaper(paper, { 1: 0, 2: 1, 3: 2, 4: 3, 5: 0 });
  assert.equal(r.correct, 5); assert.equal(r.wrong, 0); assert.equal(r.unanswered, 0);
  assert.equal(r.percent, 100);
  assert.equal(r.topics.every((t) => t.weak === false), true);
});

test("partial score separates wrong from unanswered", () => {
  const r = scorePaper(paper, { 1: 0, 2: 3, 3: 2 });
  assert.equal(r.correct, 2); assert.equal(r.wrong, 1); assert.equal(r.unanswered, 2);
  assert.equal(r.percent, 40);
});

test("zero score with everything answered", () => {
  const r = scorePaper(paper, { 1: 3, 2: 3, 3: 3, 4: 0, 5: 3 });
  assert.equal(r.correct, 0); assert.equal(r.wrong, 5); assert.equal(r.unanswered, 0);
  assert.equal(r.percent, 0);
});

test("zero score by leaving the paper untouched is not a weakness", () => {
  const r = scorePaper(paper, {});
  assert.equal(r.correct, 0); assert.equal(r.unanswered, 5); assert.equal(r.wrong, 0);
  const bearings = r.topics.find((t) => t.slug === "bearings");
  assert.equal(bearings.weak, false, "unattempted topic must not be flagged weak");
});

test("a topic is weak only with wrong answers and no correct ones", () => {
  const r = scorePaper(paper, { 1: 3, 2: 3, 3: 2, 4: 3, 5: undefined });
  const loi = r.topics.find((t) => t.slug === "laws-of-indices");
  const prob = r.topics.find((t) => t.slug === "probability");
  assert.equal(loi.weak, true);
  assert.equal(prob.weak, false, "one right answer means the topic is not a demonstrated weakness");
});

test("weakest topics sort first, unattempted last", () => {
  const r = scorePaper(paper, { 3: 2 });
  assert.notEqual(r.topics[0].slug, "probability");
  assert.equal(r.topics.at(-1).weak, false);
});

test("scoring is idempotent — a duplicate submission cannot double count", () => {
  const answers = { 1: 0, 2: 1 };
  const a = scorePaper(paper, answers);
  const b = scorePaper(paper, answers);
  assert.deepEqual(a, b);
  assert.equal(a.correct + a.wrong + a.unanswered, 5);
});

test("clock warns under five minutes and expires at zero", () => {
  assert.equal(clockState(1800), "normal");
  assert.equal(clockState(301), "normal");
  assert.equal(clockState(300), "low");
  assert.equal(clockState(1), "low");
  assert.equal(clockState(0), "expired");
  assert.equal(clockState(-5), "expired");
});
