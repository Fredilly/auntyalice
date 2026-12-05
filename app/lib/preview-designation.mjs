/**
 * Which preview lessons may appear in public discovery.
 *
 * A preview lesson is content a teacher submitted and nobody approved. Rendering it at its own
 * URL, clearly labelled, is how it is reviewed and demonstrated. That is different from putting
 * it in a listing, a search result or a practice paper — which presents unapproved content as
 * part of the product.
 *
 * Only slugs listed here may be discovered publicly. Everything else is reachable by direct link
 * with the "awaiting academic review" notice and nothing more.
 */
export const PUBLIC_DEMO_SLUGS = new Set([
  "algebraic-expressions",
  "laws-of-indices",
  "number-bases",
  "biology-cell-structure",
  "english-inference",
  "english-summary-writing",
]);

export function isPublicDemo(slug) {
  return PUBLIC_DEMO_SLUGS.has(slug);
}
