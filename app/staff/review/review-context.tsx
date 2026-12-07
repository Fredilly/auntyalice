import { headers } from "next/headers";
import { forbidden, redirect } from "next/navigation";
import { reviewRoles } from "../../lib/review-flow.mjs";
import { currentStaffActor, requireRole } from "../../lib/staff-auth.mjs";

/**
 * Resolves the reviewer for this request.
 *
 * The Access JWT is tried first: it is per-request, cannot expire between page loads, and is the
 * credential Access actually enforces. The cookie session is a fallback, so an expired cookie no
 * longer strands a signed-in reviewer on a 403.
 *
 * Three outcomes, deliberately distinct:
 *   no identity at all      → redirect to sign-in (not an error page)
 *   identity, insufficient role → forbidden (they are staff, but not a reviewer)
 *   reviewer/admin          → proceed
 */
export async function reviewActor() {
  const request = { headers: await headers() };
  const actor = await currentStaffActor(request);
  if (!actor) redirect("/staff/login");
  if (!requireRole(actor, reviewRoles)) forbidden();
  return actor;
}
