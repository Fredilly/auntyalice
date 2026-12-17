/**
 * Subject identity for lessons and papers.
 *
 * Interim rule until a subject column exists on academy.lessons: English lessons are
 * authored with an `english-` slug prefix. Deriving the subject from the slug keeps the
 * curriculum shipping today, and the function is the single place to change when the
 * schema gains a real field.
 */
export const SUBJECTS = [
  { id: "mathematics", name: "Mathematics" },
  { id: "english", name: "English Language" },
  { id: "biology", name: "Biology" },
  { id: "physics", name: "Physics" },
  { id: "chemistry", name: "Chemistry" },
];

/**
 * Explicit metadata first. New content states its subject; only lessons authored before the
 * field existed fall back to the slug prefix, and that fallback is not to be used for
 * anything new.
 */
export function subjectOfLesson(lesson) {
  return lesson?.subject ?? subjectOf(lesson?.slug);
}

export function subjectOf(slug) {
  const value = String(slug ?? "");
  if (value.startsWith("english-") || /^(comprehension|summary|vocabulary|essay|letter|speech|report|article)/.test(value)) return "english";
  if (value.startsWith("biology-") || value === "photosynthesis") return "biology";
  if (value.startsWith("physics-")) return "physics";
  if (value.startsWith("chemistry-")) return "chemistry";
  return "mathematics";
}

export function subjectName(id) {
  return SUBJECTS.find((s) => s.id === id)?.name ?? "All subjects";
}

/** Filter a question bank to one subject; an unknown or absent id means everything. */
export function questionsForSubject(questions, subject) {
  if (!subject) return questions;
  return questions.filter((q) => (q.subject ?? subjectOf(q.slug)) === subject);
}
