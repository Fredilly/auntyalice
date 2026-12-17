import { subjectOfLesson } from "./subjects.mjs";

/**
 * Pick the next lesson in the same subject from the learning catalogue.
 * Published lessons only continue to other published lessons; preview demos continue to
 * other preview demos, so a learner is never passed from a reviewed lesson into unreviewed
 * content (or the reverse) by the "next lesson" button.
 */
export function nextLessonInSubject(lessons, slug, { preview = false, subject = null } = {}) {
  const subjectId = subject ?? subjectOfLesson({ slug });
  const siblings = (Array.isArray(lessons) ? lessons : [])
    .filter((row) => Boolean(row?.preview) === Boolean(preview) && subjectOfLesson(row) === subjectId);
  const at = siblings.findIndex((row) => row.slug === slug);
  const next = at >= 0 && siblings.length > 1 ? siblings[(at + 1) % siblings.length] : null;
  return { subject: subjectId, next: next ? { slug: next.slug, title: next.title ?? next.slug } : null };
}
