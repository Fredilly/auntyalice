import "server-only";

import { resolveIdentity } from "../../../lib/identity.mjs";
import { resolveActorFromIdentity } from "../../../lib/staff-auth.mjs";
import { candidateSubjects } from "../../../lib/identity-contract.mjs";

/**
 * Says what the Worker thinks it knows about the caller.
 *
 * The owner hit a 403 while holding a valid Access token and an admin row, and every layer looked
 * correct in isolation. This endpoint exists so that question is answered by the system rather
 * than by guesswork: it reports the validated subject, the email claim, the forms we searched for
 * and whether a row matched. It reports no secrets and grants nothing.
 */
export async function GET(request: Request) {
  const identity = await resolveIdentity(request);
  if (!identity) {
    return Response.json(
      { authenticated: false, reason: "No validated Access token reached the Worker." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const actor = await resolveActorFromIdentity(identity);
  return Response.json({
    authenticated: true,
    subject: identity.subject,
    email: identity.email,
    lookedUp: candidateSubjects(identity),
    staff: actor ? { id: actor.id, role: actor.role } : null,
    verdict: actor ? `Resolved as ${actor.role}.` : "Authenticated, but no active staff row matched those forms.",
  }, { status: 200, headers: { "Cache-Control": "no-store" } });
}
