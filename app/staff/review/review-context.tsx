import { headers } from "next/headers";
import { forbidden } from "next/navigation";
import { reviewRoles } from "../../lib/review-flow.mjs";
import { requireRole, readCurrentSessionActor } from "../../lib/staff-auth.mjs";

export async function reviewActor() {
  const actor = await readCurrentSessionActor({ headers: await headers() });
  if (!actor || !requireRole(actor, reviewRoles)) forbidden();
  return actor;
}
