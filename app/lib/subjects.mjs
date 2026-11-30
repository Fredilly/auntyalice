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
];

export function subjectOf(slug) {
  return String(slug ?? "").startsWith("english-") ? "english" : "mathematics";
}

export function subjectName(id) {
  return SUBJECTS.find((s) => s.id === id)?.name ?? "All subjects";
}

/** Filter a question bank to one subject; an unknown or absent id means everything. */
export function questionsForSubject(questions, subject) {
  if (!subject) return questions;
  return questions.filter((q) => subjectOf(q.slug) === subject);
}
