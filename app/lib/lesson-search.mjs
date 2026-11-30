/**
 * Lesson search helpers. Plain .mjs so they can be unit-tested without a browser or a
 * TypeScript loader — the page imports the same functions it is tested through.
 */

/** A repeated ?q= arrives as an array; take the first value rather than crashing on trim. */
export function readQuery(raw) {
  const first = Array.isArray(raw) ? raw[0] : raw;
  return (first ?? "").trim().slice(0, 120);
}

/** Every query word must appear in the lesson's text, so multi-word queries narrow. */
export function matchLessons(lessons, query) {
  const needle = String(query ?? "").toLowerCase().trim();
  if (!needle) return lessons;
  const words = needle.split(/\s+/).filter(Boolean);
  return lessons.filter((l) => {
    const haystack = `${l.title ?? ""} ${l.slug ?? ""} ${l.summary ?? ""}`.toLowerCase().replace(/-/g, " ");
    return words.every((w) => haystack.includes(w));
  });
}
