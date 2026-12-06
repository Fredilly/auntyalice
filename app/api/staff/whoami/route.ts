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
  let staff;
  try {
    staff = await resolveStaffForIdentity(identity);
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const reason = /^(staff_database_not_configured|staff_database_url_invalid|staff_lookup_transport_failed|staff_lookup_response_invalid|staff_lookup_http_[1-5][0-9]{2})$/.test(message)
      ? message : "staff_lookup_unavailable";
    return Response.json({ authenticated: true, staff: null, reason },
      { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  return Response.json({
    authenticated: true,
    subject: identity.subject,
    email: identity.email,
    lookedUp: candidateSubjects(identity),
    staff: staff ? { id: staff.id, role: staff.role } : null,
    verdict: staff ? `Resolved as ${staff.role}.` : "Authenticated, but no active staff row matched those forms.",
  }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
