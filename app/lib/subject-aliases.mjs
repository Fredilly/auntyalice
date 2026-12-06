/**
 * Subject slugs have three spellings in this codebase: the catalogue's display names
 * ("English Language"), the slugs built from them ("english-language"), and the short ids used
 * by lessons and CBT ("english"). The owner hit a 404 because only the second was accepted.
 *
 * One resolver, used by every route, so a card can never point at a page that does not exist.
 */
export const ALIASES = {
  english: "english language",
  "use-of-english": "use of english",
  maths: "mathematics",
  math: "mathematics",
  agric: "agricultural science",
  "agricultural-science": "agricultural science",
  "basic-science": "basic science",
  "social-studies": "social studies",
  "verbal-reasoning": "verbal reasoning",
  "quantitative-reasoning": "quantitative reasoning",
  literature: "literature in english",
};

export function slugify(value) {
  return String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/** The catalogue subject a requested slug means, or null. */
export function resolveSubject(subjects, requested) {
  const wanted = String(requested ?? "").toLowerCase();
  const direct = subjects.find((s) => slugify(s) === wanted);
  if (direct) return direct;
  const aliased = ALIASES[wanted];
  if (!aliased) return null;
  return subjects.find((s) => slugify(s) === slugify(aliased)) ?? null;
}

/** The canonical URL for a subject, so links are built the same way they are resolved. */
export function subjectHref(examSlug, subject) {
  return `/learn/${examSlug}/${slugify(subject)}`;
}
