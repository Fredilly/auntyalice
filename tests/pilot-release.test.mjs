import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { SUBJECTS, subjectOf, subjectOfLesson, subjectName } from "../app/lib/subjects.mjs";
import { nextLessonInSubject } from "../app/lib/next-lesson.mjs";
import { WAEC_MATHS } from "../scripts/waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "../scripts/waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "../scripts/waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "../scripts/waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "../scripts/waec-chemistry-syllabus.mjs";

test("the Academy exposes all five WAEC pilot subjects", () => {
  assert.deepEqual(SUBJECTS.map((s) => s.id), ["mathematics", "english", "biology", "physics", "chemistry"]);
  assert.equal(subjectName("physics"), "Physics");
  assert.equal(subjectName("chemistry"), "Chemistry");
});

test("lessons are filed under the right subject, including Physics and Chemistry", () => {
  assert.equal(subjectOf("physics-atomic"), "physics");
  assert.equal(subjectOf("physics-gas-laws"), "physics");
  assert.equal(subjectOf("chemistry-organic"), "chemistry");
  assert.equal(subjectOf("chemistry-electrolysis"), "chemistry");
  assert.equal(subjectOf("biology-transport"), "biology");
  assert.equal(subjectOf("photosynthesis"), "biology");
  assert.equal(subjectOf("english-oral-vowels"), "english");
  assert.equal(subjectOf("laws-of-indices"), "mathematics");
  assert.equal(subjectOfLesson({ slug: "physics-atomic", subject: "physics" }), "physics");
  assert.equal(subjectOfLesson({ slug: "mystery", subject: "chemistry" }), "chemistry");
});

test("the pilot catalogue is 183 objectives over 143 unique lessons across five subjects", () => {
  const maps = [WAEC_MATHS, WAEC_ENGLISH, WAEC_BIOLOGY, WAEC_PHYSICS, WAEC_CHEMISTRY];
  const items = maps.flatMap((map) => map.flatMap((section) => section.items));
  assert.equal(items.length, 183);
  assert.equal(items.filter((item) => !item.slug).length, 0);
  assert.equal(new Set(items.map((item) => item.slug)).size, 143);
});

test("the production staging script is driven by all five maps and never approves", () => {
  const source = readFileSync(new URL("../scripts/publish-production-content.mjs", import.meta.url), "utf8");
  for (const marker of ["WAEC_MATHS", "WAEC_ENGLISH", "WAEC_BIOLOGY", "WAEC_PHYSICS", "WAEC_CHEMISTRY"]) {
    assert.match(source, new RegExp(marker));
  }
  assert.doesNotMatch(source, /advance_review\([^)]*"approved"/s);
  assert.match(source, /"--stage"/);
  assert.match(source, /"--publish"/);
});

test("next lesson stays inside the same subject and never crosses between preview and published", () => {
  const lessons = [
    { slug: "physics-atomic", title: "Atomic", subject: "physics" },
    { slug: "physics-waves", title: "Waves", subject: "physics" },
    { slug: "chemistry-organic", title: "Organic", subject: "chemistry" },
    { slug: "algebraic-expressions", title: "Algebraic Expressions", preview: true },
    { slug: "laws-of-indices", title: "Laws of Indices", preview: true },
    { slug: "biology-cell-structure", title: "Cell Structure", preview: true },
  ];
  assert.deepEqual(nextLessonInSubject(lessons, "physics-atomic", { subject: "physics" }), { subject: "physics", next: { slug: "physics-waves", title: "Waves" } });
  assert.deepEqual(nextLessonInSubject(lessons, "physics-waves", { subject: "physics" }), { subject: "physics", next: { slug: "physics-atomic", title: "Atomic" } });
  assert.equal(nextLessonInSubject(lessons, "chemistry-organic", { subject: "chemistry" }).next, null);
  assert.deepEqual(nextLessonInSubject(lessons, "algebraic-expressions", { preview: true }).next, { slug: "laws-of-indices", title: "Laws of Indices" });
  assert.deepEqual(nextLessonInSubject(lessons, "laws-of-indices", { preview: true }).next, { slug: "algebraic-expressions", title: "Algebraic Expressions" });
  // a published lesson must not jump to a preview demo
  assert.equal(nextLessonInSubject(lessons, "physics-atomic", { preview: false, subject: "physics" }).next?.slug, "physics-waves");
});
