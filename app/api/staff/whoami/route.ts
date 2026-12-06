import "server-only";

import { resolveIdentity } from "../../../lib/identity.mjs";
import { resolveStaffForIdentity } from "../../../lib/staff-auth.mjs";
import { candidateSubjects } from "../../../lib/identity-contract.mjs";

/**
 * Reports what the Worker knows about the caller.
 *
 * A valid Access token and an admin row produced a 403 with every layer looking correct in
 * isolation. This answers that question from the system instead of by guesswork: the validated
 * subject, the email claim, the forms searched and whether a row matched. No secrets, no grants.
 */
export async function GET(request: Request) {
  let denial = "access_verification_failed";
  const identity = await resolveIdentity(request, reason => { denial = reason; });
  if (!identity) {
    return Response.json({ authenticated: false, reason: denial },
      { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  const staff = await resolveStaffForIdentity(identity);
  return Response.json({
    authenticated: true,
    subject: identity.subject,
    email: identity.email,
    lookedUp: candidateSubjects(identity),
    staff: staff ? { id: staff.id, role: staff.role } : null,
    verdict: staff ? `Resolved as ${staff.role}.` : "Authenticated, but no active staff row matched those forms.",
  }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
