import assert from "node:assert/strict";
import test from "node:test";
import { reviewChecklist } from "../app/lib/publishing.mjs";
import { handleBatchReview } from "../app/lib/review-flow.mjs";
import { lessonFlags, filterReviewQueue, normaliseFilters, queueSummary } from "../app/lib/review-queue.mjs";
import { subjectForSlug } from "../app/lib/curriculum-index.mjs";

const approval = Object.fromEntries(Object.keys(reviewChecklist).map((key) => [key, true]));
const reviewer = { id: "reviewer-1", subject: "auth-1", role: "admin", active: true };

function blocks(overrides = {}) {
  return {
    objectives: { type: "objectives", items: ["One", "Two", "Three"] },
    section: { type: "section", heading: "Heading", paras: [Array(10).fill("Paragraph one is long enough to count as teaching prose in a real lesson.").join(" "), Array(10).fill("Paragraph two is also long enough to count as teaching prose in a real lesson.").join(" ")] },
    worked: { type: "worked", title: "Example", steps: [{ text: "Step", math: "x = 1" }], answer: "1" },
    mistakes: { type: "mistakes", items: [{ wrong: "a", why: "b", right: "c" }, { wrong: "d", why: "e", right: "f" }] },
    ...overrides,
  };
}

function cleanQuestions() {
  return Array.from({ length: 5 }, (_, i) => ({
    id: `q${i + 1}`, prompt: `Question number ${i + 1} asks something clear`,
    options: ["First", "Second", "Third", "Fourth"], answer: i % 4, explanation: `Because option ${i % 4 + 1} is correct.`,
  }));
}

function cleanLesson(extra = {}) {
  const qs = cleanQuestions();
  return {
    slug: "sample-lesson", ...extra,
    blocks: [blocks().objectives, blocks().section, blocks().worked, blocks().mistakes,
      { type: "practice", questions: qs }],
  };
}

test("a complete lesson passes every automated flag check", () => {
  assert.deepEqual(lessonFlags(cleanLesson()), []);
});

test("flags catch skewed answers, missing explanations, missing teaching parts and thin prose", () => {
  const skewed = cleanLesson();
  for (const q of skewed.blocks[4].questions) q.answer = 1;
  assert.ok(lessonFlags(skewed).some((f) => f.code === "answer-spread"));

  const noExplain = cleanLesson();
  delete noExplain.blocks[4].questions[0].explanation;
  assert.ok(lessonFlags(noExplain).some((f) => f.code === "explanation"));

  const empty = { blocks: [] };
  const codes = lessonFlags(empty).map((f) => f.code);
  for (const code of ["objectives", "worked", "mistakes", "thin", "practice-count"]) assert.ok(codes.includes(code), code);
});

test("an essay lesson with a model essay and assignment is not flagged for missing worked/practice", () => {
  const essayLesson = {
    blocks: [
      { type: "objectives", items: ["One", "Two"] },
      { type: "essay", title: "Model", paragraphs: [{ text: "..." }] },
      { type: "assignment", task: "Write 450 words", guidance: ["a", "b"], model: [] },
      { type: "mistakes", items: [{ wrong: "a", why: "b", right: "c" }, { wrong: "d", why: "e", right: "f" }] },
      { type: "section", heading: "Teach", paras: ["x"] },
    ],
  };
  const codes = lessonFlags(essayLesson).map((f) => f.code);
  assert.ok(!codes.includes("worked"));
  assert.ok(!codes.includes("practice-count"));
});

test("queue filtering works by state, subject, flag status and text", () => {
  const items = [
    { id: "a", state: "submitted", subject: "biology", title: "Cells", summary: "cell structure", flags: [{ code: "worked", label: "No worked example or model" }] },
    { id: "b", state: "approved", subject: "chemistry", title: "Moles", summary: "mole concept", flags: [] },
    { id: "c", state: "submitted", subject: "biology", title: "Genetics", summary: "inheritance", flags: [] },
  ];
  assert.deepEqual(filterReviewQueue(items, { state: "submitted" }).map((i) => i.id), ["a", "c"]);
  assert.deepEqual(filterReviewQueue(items, { subject: "chemistry" }).map((i) => i.id), ["b"]);
  assert.deepEqual(filterReviewQueue(items, { flag: "flagged" }).map((i) => i.id), ["a"]);
  assert.deepEqual(filterReviewQueue(items, { flag: "clean" }).map((i) => i.id), ["b", "c"]);
  assert.deepEqual(filterReviewQueue(items, { q: "MOLE" }).map((i) => i.id), ["b"]);
  assert.deepEqual(filterReviewQueue(items, { state: "bogus", flag: "bogus" }), items);
  assert.deepEqual(normaliseFilters({ state: "nope", subject: "", q: " x " }), { state: "all", flag: "all", subject: "all", q: "x" });
  assert.deepEqual(queueSummary(items), { total: 3, submitted: 2, approved: 1, flagged: 1 });
});

test("subjects are derived from the syllabus map that references each slug", () => {
  assert.equal(subjectForSlug("chemistry-organic"), "chemistry");
  assert.equal(subjectForSlug("biology-cell-structure"), "biology");
  assert.equal(subjectForSlug("english-main-idea"), "english");
  assert.equal(subjectForSlug("physics-radioactivity"), "physics");
  assert.equal(subjectForSlug("laws-of-indices"), "mathematics");
});

function batchRepo() {
  const lessons = new Map([
    ["l1", { id: "l1", revisionId: "l1-v1", state: "submitted", authorId: "teacher", ownerId: "teacher" }],
    ["l2", { id: "l2", revisionId: "l2-v1", state: "submitted", authorId: "teacher", ownerId: "teacher" }],
  ]);
  return {
    lessons,
    async get(actor, id) {
      if (!["admin", "reviewer"].includes(actor.role)) return { ok: false, status: 403, error: "Reviewer access required." };
      const lesson = lessons.get(id);
      return lesson ? { ok: true, value: { ...lesson } } : { ok: false, status: 404, error: "Lesson not found." };
    },
    async transition(actor, lesson, action, decision) {
      const { validateReviewDecision } = await import("../app/lib/review-flow.mjs");
      if (lesson.revisionId !== decision.revisionId || lesson.state !== lessons.get(lesson.id).state) {
        return { ok: false, status: 409, error: "This revision has changed. Reload the lesson before making a decision." };
      }
      const result = validateReviewDecision(actor, lesson, action, decision);
      if (!result.ok) return result;
      lessons.set(lesson.id, { ...lesson, state: result.value });
      return { ok: true, value: { state: result.value } };
    },
  };
}

function batchRequest(body) {
  return new Request("https://academy.test/api/staff/review/batch", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
  });
}

test("batch approval approves every eligible lesson and reports per-lesson results", async () => {
  const repo = batchRepo();
  const response = await handleBatchReview(batchRequest({
    action: "approve", approval,
    items: [{ id: "l1", revisionId: "l1-v1" }, { id: "l2", revisionId: "l2-v1" }],
  }), repo, reviewer);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.succeeded, 2);
  assert.equal(body.failed, 0);
  assert.deepEqual(body.results.map((r) => r.state), ["approved", "approved"]);
  assert.equal(repo.lessons.get("l1").state, "approved");
});

test("batch approval needs all five checklist items and a reviewer", async () => {
  const repo = batchRepo();
  const missingCheck = await handleBatchReview(batchRequest({
    action: "approve", approval: { ...approval, accuracy: false }, items: [{ id: "l1", revisionId: "l1-v1" }],
  }), repo, reviewer);
  assert.equal(missingCheck.status, 400);
  assert.equal(repo.lessons.get("l1").state, "submitted");

  const teacher = await handleBatchReview(batchRequest({ action: "approve", approval, items: [{ id: "l1", revisionId: "l1-v1" }] }), repo, { ...reviewer, role: "teacher" });
  assert.equal(teacher.status, 403);
  const anonymous = await handleBatchReview(batchRequest({ action: "approve", approval, items: [{ id: "l1", revisionId: "l1-v1" }] }), repo, null);
  assert.equal(anonymous.status, 401);
});

test("a stale revision in a batch fails alone; the rest still approve", async () => {
  const repo = batchRepo();
  const response = await handleBatchReview(batchRequest({
    action: "approve", approval,
    items: [{ id: "l1", revisionId: "l1-v0" }, { id: "l2", revisionId: "l2-v1" }],
  }), repo, reviewer);
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.succeeded, 1);
  assert.equal(body.failed, 1);
  assert.equal(repo.lessons.get("l1").state, "submitted");
  assert.equal(repo.lessons.get("l2").state, "approved");
});

test("batch publish only works for approved lessons and rejects empty or oversized selections", async () => {
  const repo = batchRepo();
  const early = await handleBatchReview(batchRequest({ action: "publish", items: [{ id: "l1", revisionId: "l1-v1" }] }), repo, reviewer);
  assert.equal((await early.json()).failed, 1);

  await handleBatchReview(batchRequest({ action: "approve", approval, items: [{ id: "l1", revisionId: "l1-v1" }] }), repo, reviewer);
  const published = await handleBatchReview(batchRequest({ action: "publish", items: [{ id: "l1", revisionId: "l1-v1" }] }), repo, reviewer);
  assert.equal((await published.json()).succeeded, 1);
  assert.equal(repo.lessons.get("l1").state, "published");

  assert.equal((await handleBatchReview(batchRequest({ action: "publish", items: [] }), repo, reviewer)).status, 400);
  const tooMany = Array.from({ length: 51 }, (_, i) => ({ id: `x${i}`, revisionId: "v" }));
  assert.equal((await handleBatchReview(batchRequest({ action: "publish", items: tooMany }), repo, reviewer)).status, 400);
});
