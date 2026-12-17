/**
 * Pure staging planner and connection-identity guard for the WAEC pilot.
 *
 * Actions:
 *   stage               lesson absent in production -> insert v1 as submitted
 *   restage             submitted revision differs -> insert next revision as submitted
 *   already-staged      submitted (or approved) latest revision already matches dev -> no write
 *   preserve-approved   approved revision is never replaced by automation
 *   preserve-published  published revision is never modified
 *   no-source           dev has no submitted/approved/published revision for the slug
 */

/**
 * The Neon endpoint each Academy database must use. Neon production and development branches
 * share one PostgreSQL cluster (same system identifier), so the system identifier cannot prove
 * which branch a connection targets. The endpoint host is branch-specific: these mappings are
 * verified against the Neon project (production br-cool-dew-bej2nnqi = ep-steep-wave-bewhdhwc,
 * development br-lucky-cloud-be62md6i = ep-curly-term-bev67zfn).
 */
export const NEON_ENDPOINTS = Object.freeze({
  production: Object.freeze({ branch: "br-cool-dew-bej2nnqi", endpoint: "ep-steep-wave-bewhdhwc" }),
  development: Object.freeze({ branch: "br-lucky-cloud-be62md6i", endpoint: "ep-curly-term-bev67zfn" }),
});

export function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

export function planStaging(candidates, dev, prod) {
  const actions = [];
  for (const item of candidates) {
    const source = dev[item.slug];
    const current = prod[item.slug];
    if (!source || !["submitted", "approved", "published"].includes(source.state)) {
      actions.push({ ...item, action: "no-source", previousState: current?.state ?? null });
      continue;
    }
    if (current?.state === "published") {
      actions.push({ ...item, action: "preserve-published", previousState: current.state });
      continue;
    }
    if (current?.state === "approved") {
      actions.push({ ...item, action: "preserve-approved", previousState: current.state });
      continue;
    }
    if (current?.state === "submitted" && canonicalJson(current.content) === canonicalJson(source.content)) {
      actions.push({ ...item, action: "already-staged", previousState: current.state });
      continue;
    }
    actions.push({ ...item, action: current ? "restage" : "stage", previousState: current?.state ?? null });
  }
  return actions;
}

export function summarisePlan(actions) {
  const counts = {};
  for (const item of actions) counts[item.action] = (counts[item.action] ?? 0) + 1;
  return counts;
}

/** Extract the Neon endpoint id (ep-…) from a connection string host, or "" if not a Neon host. */
export function neonEndpointOf(url) {
  let host;
  try { host = new URL(url).hostname.toLowerCase(); } catch { return ""; }
  const match = /^(ep-[a-z0-9]+(?:-[a-z0-9]+)*?)(?:-pooler)?\.[a-z0-9.-]*\.neon\.tech$/.exec(host);
  return match ? match[1] : "";
}

/**
 * Verify the two connection strings before any write.
 *
 * Production and development branches share a PostgreSQL system identifier, so this checks the
 * exact Neon endpoint-to-branch mapping instead. Swapping the two URLs, pointing either at a
 * different endpoint, or pointing either at a non-Academy database is refused.
 */
export function verifyConnectionIdentity({ prodUrl, devUrl, prodIdentity, devIdentity }) {
  const problems = [];
  let prodHost = "";
  let devHost = "";
  try { prodHost = new URL(prodUrl).hostname.toLowerCase(); } catch { /* reported below */ }
  try { devHost = new URL(devUrl).hostname.toLowerCase(); } catch { /* reported below */ }
  if (!prodHost || !devHost) problems.push("a connection string is not a valid PostgreSQL URL");

  const prodEndpoint = neonEndpointOf(prodUrl);
  const devEndpoint = neonEndpointOf(devUrl);
  const wantProd = NEON_ENDPOINTS.production.endpoint;
  const wantDev = NEON_ENDPOINTS.development.endpoint;

  if (prodHost && prodHost === devHost) problems.push("DATABASE_URL and DEV_DATABASE_URL use the same database host");

  if (prodEndpoint && prodEndpoint === wantDev) {
    problems.push(`DATABASE_URL points at the development Neon endpoint ${wantDev} — production must use ${wantProd} (${NEON_ENDPOINTS.production.branch})`);
  } else if (prodEndpoint !== wantProd) {
    problems.push(`DATABASE_URL endpoint is ${prodEndpoint || "not a Neon endpoint"}; expected production endpoint ${wantProd} (branch ${NEON_ENDPOINTS.production.branch})`);
  }

  if (devEndpoint && devEndpoint === wantProd) {
    problems.push(`DEV_DATABASE_URL points at the production Neon endpoint ${wantProd} — development must use ${wantDev} (${NEON_ENDPOINTS.development.branch})`);
  } else if (devEndpoint !== wantDev) {
    problems.push(`DEV_DATABASE_URL endpoint is ${devEndpoint || "not a Neon endpoint"}; expected development endpoint ${wantDev} (branch ${NEON_ENDPOINTS.development.branch})`);
  }

  // If the server reports its Neon branch, it must agree with the endpoint mapping. Some roles
  // cannot read the setting; the endpoint check above still stands on its own.
  if (prodIdentity?.branch && prodIdentity.branch !== NEON_ENDPOINTS.production.branch) {
    problems.push(`production server reports branch ${prodIdentity.branch}; expected ${NEON_ENDPOINTS.production.branch}`);
  }
  if (devIdentity?.branch && devIdentity.branch !== NEON_ENDPOINTS.development.branch) {
    problems.push(`development server reports branch ${devIdentity.branch}; expected ${NEON_ENDPOINTS.development.branch}`);
  }

  if (prodIdentity && devIdentity) {
    if (prodIdentity.db !== devIdentity.db) problems.push("the two connections use different database names — expected the same Academy schema name");
    if (prodIdentity.usr === devIdentity.usr) problems.push("production and development use the same database role — expected distinct roles");
    // Shared system identifiers are expected on Neon branches of one project and are not a failure.
    if (!prodIdentity.tables?.includes("academy.lessons")) problems.push("production is missing academy.lessons — wrong database");
    if (!devIdentity.tables?.includes("academy.lessons")) problems.push("development is missing academy.lessons — wrong database");
  }
  return problems;
}

/**
 * Staff gate per mode. Reads never require an author or reviewer; staging needs one active
 * teacher to submit revisions; publishing relies on the per-lesson approval query (an approval
 * must come from an active reviewer or admin who is neither author nor owner).
 * Inactive rows are counted so a missing active teacher is diagnosable without guessing.
 */
export function staffGateProblems(mode, staff) {
  const problems = [];
  if (mode === "stage" && !((staff?.activeTeachers ?? 0) > 0)) {
    problems.push("production has no active teacher — submitting revisions requires a genuine active teacher account. An administrator cannot submit, and the inactive teacher row must not be re-activated or duplicated without the owner deciding whether it is a real person.");
  }
  return problems;
}

/** Staff summary from rows of { role, active }. */
export function summariseStaff(rows) {
  const summary = { activeTeachers: 0, activeReviewers: 0, activeAdmins: 0, inactiveTeachers: 0, inactiveReviewers: 0, inactiveAdmins: 0 };
  for (const row of rows ?? []) {
    const key = `${row.active ? "active" : "inactive"}${row.role === "teacher" ? "Teachers" : row.role === "reviewer" ? "Reviewers" : row.role === "admin" ? "Admins" : ""}`;
    if (Object.hasOwn(summary, key)) summary[key] += 1;
  }
  return summary;
}
