import { resolveIdentity } from "./identity.mjs";
import { candidateSubjects } from "./identity-contract.mjs";
import { SESSION_VERSION, sign, verify } from "./session.mjs";
import * as staffRepo from "./staff-repo.mjs";

if (typeof window !== "undefined") throw new Error("Staff auth is server-only");

const cookieName = "__Host-staff_session";
const sessionSeconds = 15 * 60;
const roles = ["teacher", "reviewer", "admin"];
const text = (value) => typeof value === "string" && value.trim().length > 0;

function staffActor(record) {
  if (record?.active !== true || !text(record.id) || !text(record.subject) || !roles.includes(record.role)) {
    return null;
  }
  return { id: record.id, subject: record.subject, role: record.role, active: true };
}

// Only a verified identity enters here. A present but invalid row must never
// fall through to a different subject: this preserves revocation semantics.
export async function resolveStaffForIdentity(identity, repository = staffRepo) {
  for (const subject of candidateSubjects(identity)) {
    const staff = await repository.findStaffBySubject(subject);
    if (staff !== null && staff !== undefined) {
      return staff?.subject === subject ? staffActor(staff) : null;
    }
  }
  return null;
}

export async function resolveActor(request, repository = staffRepo, onDenial = () => {}) {
  const identity = await resolveIdentity(request, onDenial);
  if (!identity) return null;
  const actor = await resolveStaffForIdentity(identity, repository);
  if (!actor) onDenial("staff_mapping_missing_or_inactive");
  return actor;
}

/**
 * The actor for a staff page or API call, from whichever credential is present.
 *
 * Access protects these paths, so the signed Access JWT arrives on every request and is the
 * primary credential. The short-lived cookie is only a fallback: relying on it alone meant a
 * reviewer who navigated straight to /staff/review — or who had been signed in for more than
 * fifteen minutes — was refused with a 403 while Access still considered them authenticated.
 */
export async function currentStaffActor(request, repository = staffRepo) {
  const identity = await resolveIdentity(request);
  if (identity) {
    const viaAccess = await resolveStaffForIdentity(identity, repository);
    if (viaAccess) return viaAccess;
  }
  return readCurrentSessionActor(request, repository);
}

/**
 * CSRF guard for mutating staff endpoints.
 *
 * The cookie session is a fallback credential, and a cookie is exactly what a cross-site request
 * can carry. Browsers send Origin on cross-origin POSTs; a mismatch is refused. Requests with no
 * Origin header (curl, server-to-server) are allowed because no browser is involved.
 */
export function sameOriginOk(request) {
  const origin = request.headers.get("origin");
  if (origin === null) return true;
  const host = request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function readSessionActor(request) {
  const cookies = request.headers.get("cookie");
  if (!cookies) return null;

  let token;
  for (const cookie of cookies.split(";")) {
    const pair = cookie.trimStart();
    if (!pair.startsWith(`${cookieName}=`)) continue;
    if (token !== undefined) return null;
    token = pair.slice(cookieName.length + 1);
  }
  if (!token) return null;

  const session = verify(token);
  return session.ok ? staffActor(session.payload) : null;
}

// A signed cookie proves prior authentication, not current authorization.
export async function readCurrentSessionActor(request, repository = staffRepo) {
  const session = readSessionActor(request);
  if (!session) return null;
  try {
    const current = staffActor(await repository.findStaffBySubject(session.subject));
    return current?.id === session.id && current.subject === session.subject &&
      current.role === session.role ? current : null;
  } catch {
    return null;
  }
}

export function requireRole(actor, allowedRoles) {
  return Boolean(actor && roles.includes(actor.role) && allowedRoles.includes(actor.role));
}

function actorResponse({ id, role }, cookie) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json({ actor: { id, role } }, { headers });
}

function errorResponse(status, error) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

function sessionCookie(token, maxAge) {
  return `${cookieName}=${token}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export async function establishSession(request, repository = staffRepo) {
  try {
    let denial = "staff_authorization_denied";
    const actor = await resolveActor(request, repository, reason => { denial = reason; });
    if (!actor) {
      console.warn("[staff-auth]", denial);
      return errorResponse(401, "An authorized staff identity is required");
    }

    const token = sign({ ...actor, v: SESSION_VERSION, exp: Date.now() + sessionSeconds * 1000 });
    return actorResponse(actor, sessionCookie(token, sessionSeconds));
  } catch {
    console.warn("[staff-auth]", "staff_session_unavailable");
    return errorResponse(503, "Staff sign-in unavailable");
  }
}

export function logout() {
  return new Response(null, {
    status: 204,
    headers: { "Cache-Control": "no-store", "Set-Cookie": sessionCookie("", 0) },
  });
}

export async function me(request, repository = staffRepo) {
  const actor = await currentStaffActor(request, repository);
  return actor ? actorResponse(actor) : errorResponse(401, "Staff session required");
}
