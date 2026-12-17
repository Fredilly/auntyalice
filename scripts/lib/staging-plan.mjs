/**
 * Pure staging planner for the WAEC pilot. Shared by the production publisher and its tests.
 * Actions:
 *   stage               lesson absent in production -> insert v1 as submitted
 *   restage             submitted revision differs -> insert next revision as submitted
 *   already-staged      submitted (or approved) latest revision already matches dev -> no write
 *   preserve-approved   approved revision is never replaced by automation
 *   preserve-published  published revision is never modified
 *   no-source           dev has no submitted/approved/published revision for the slug
 */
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

/** Verify the two connection strings point at different databases before any write. */
export function verifyConnectionIdentity({ prodUrl, devUrl, prodIdentity, devIdentity }) {
  const problems = [];
  const hostOf = (url) => { try { return new URL(url).host.toLowerCase(); } catch { return ""; } };
  const prodHost = hostOf(prodUrl);
  const devHost = hostOf(devUrl);
  if (!prodHost || !devHost) problems.push("a connection string is not a valid PostgreSQL URL");
  if (prodHost && prodHost === devHost) problems.push("DATABASE_URL and DEV_DATABASE_URL use the same database host");
  if (prodIdentity?.db !== devIdentity?.db) problems.push("the two connections use different database names — expected the same Academy schema name");
  if (prodIdentity?.usr === devIdentity?.usr) problems.push("production and development use the same database role — expected distinct roles");
  if (prodIdentity?.system === devIdentity?.system) problems.push("both connections resolve to the same database system identifier");
  if (!prodIdentity?.tables?.includes("academy.lessons")) problems.push("production is missing academy.lessons — wrong database");
  if (!devIdentity?.tables?.includes("academy.lessons")) problems.push("development is missing academy.lessons — wrong database");
  return problems;
}
