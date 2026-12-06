/**
 * The identity contract between Cloudflare Access and the staff table.
 *
 * Access gives us `claims.sub` — the identity provider's own subject. With one-time PIN that is
 * the email address; with some providers it is an opaque UUID. Staff rows, meanwhile, were
 * provisioned as `staff:<email>` (promote-staff.mjs adds that prefix, and the development
 * identity uses it too).
 *
 * Those two conventions disagree, and the disagreement is silent: the JWT is valid, the row
 * exists, and the lookup misses. The owner gets a 403 with a record sitting in the table.
 *
 * So the lookup takes candidates in priority order and the database matches any of them. The
 * stored value is never rewritten by this code — providers own `sub`, and we do not get to make
 * one up.
 */
export const STAFF_PREFIX = "staff:";

/** Every form the same person may be stored under, most specific first. */
export function candidateSubjects(identity) {
  const out = [];
  const push = (v) => {
    if (typeof v === "string" && v.trim().length > 0 && !out.includes(v.trim())) out.push(v.trim());
  };
  const sub = identity?.subject;
  const email = identity?.email;
  push(sub);
  if (typeof sub === "string" && !sub.startsWith(STAFF_PREFIX)) push(STAFF_PREFIX + sub);
  push(email);
  if (typeof email === "string" && !email.startsWith(STAFF_PREFIX)) push(STAFF_PREFIX + email);
  // A pre-prefixed subject should also match the bare email row, for the reverse case.
  if (typeof sub === "string" && sub.startsWith(STAFF_PREFIX)) push(sub.slice(STAFF_PREFIX.length));
  return out;
}

/** True when the identity's own subject is what the row is stored under. */
export function isCanonicalMatch(identity, storedSubject) {
  return typeof storedSubject === "string" && candidateSubjects(identity).includes(storedSubject);
}
