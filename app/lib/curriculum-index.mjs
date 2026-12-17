import { WAEC_MATHS } from "../../scripts/waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "../../scripts/waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "../../scripts/waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "../../scripts/waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "../../scripts/waec-chemistry-syllabus.mjs";

export const SUBJECT_LABELS = Object.freeze({
  mathematics: "Mathematics",
  english: "English Language",
  biology: "Biology",
  physics: "Physics",
  chemistry: "Chemistry",
  other: "Unmapped",
});

const bySlug = new Map();
const lists = {
  mathematics: WAEC_MATHS,
  english: WAEC_ENGLISH,
  biology: WAEC_BIOLOGY,
  physics: WAEC_PHYSICS,
  chemistry: WAEC_CHEMISTRY,
};
for (const [subject, map] of Object.entries(lists)) {
  for (const section of map) {
    for (const item of section.items) {
      if (item.slug && !bySlug.has(item.slug)) bySlug.set(item.slug, subject);
    }
  }
}

/** Subject for a lesson, taken from the WAEC map that references its slug. */
export function subjectForSlug(slug) {
  if (typeof slug !== "string") return "other";
  const mapped = bySlug.get(slug);
  if (mapped) return mapped;
  if (slug.startsWith("english-")) return "english";
  if (slug.startsWith("biology-")) return "biology";
  if (slug.startsWith("physics-")) return "physics";
  if (slug.startsWith("chemistry-")) return "chemistry";
  if (slug.includes("maths") || /-theorem|-trigonometry|-geometry|-algebra|-probability/.test(slug)) return "mathematics";
  return "other";
}

export function subjectLabelOf(subject) {
  return SUBJECT_LABELS[subject] ?? SUBJECT_LABELS.other;
}
