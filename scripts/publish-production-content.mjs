/**
 * Stage (submit for review) or publish WAEC pilot lessons on the production Academy database.
 *
 * Driven by the five WAEC syllabus maps: every mapped slug (183 objectives, 143 lessons
 * across Mathematics, English, Biology, Physics and Chemistry) is a candidate.
 *
 * Modes:
 *   --dry-run   verify both databases, print the plan and counts. No writes.
 *   --stage     insert missing lessons and re-stage changed ones as SUBMITTED revisions.
 *               Already-staged identical revisions are skipped, so running twice is a no-op.
 *               Approved and published revisions are never replaced by this script.
 *   --publish   publish revisions that already carry an approval event from a staff member
 *               who is not the author. Lessons not yet approved are skipped.
 *
 * Refuses to run unless DATABASE_URL (production) and DEV_DATABASE_URL (read-only source) are
 * set and point at different databases. --stage needs an active teacher (to submit); --publish
 * publishes only revisions approved by an active reviewer or admin who is not author or owner.
 *
 * Usage:
 *   DATABASE_URL="$PROD_APP_URL" DEV_DATABASE_URL="$DEV_READONLY_URL" \
 *     node scripts/publish-production-content.mjs --dry-run
 */
import { randomUUID } from "node:crypto";
import pg from "pg";
import { WAEC_MATHS } from "./waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "./waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "./waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "./waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "./waec-chemistry-syllabus.mjs";
import { neonEndpointOf, planStaging, staffGateProblems, summarisePlan, summariseStaff, verifyConnectionIdentity } from "./lib/staging-plan.mjs";

const DEV_BRANCH_MARKER = "br-lucky-cloud-be62md6i";

const MAPS = {
  mathematics: WAEC_MATHS, english: WAEC_ENGLISH, biology: WAEC_BIOLOGY,
  physics: WAEC_PHYSICS, chemistry: WAEC_CHEMISTRY,
};
const PUBLISH = (() => {
  const seen = new Set();
  const out = [];
  for (const [subject, map] of Object.entries(MAPS)) {
    for (const section of map) {
      for (const item of section.items) {
        if (!item.slug || seen.has(item.slug)) continue;
        seen.add(item.slug);
        out.push({ subject, slug: item.slug, exam: "waec", edition: "2021-2025", objective: `${subject}: ${item.item}` });
      }
    }
  }
  return out;
})();
const MAPPED = new Map(PUBLISH.map((item) => [item.slug, item.subject]));

const WITHHELD = new Set(["solving-quadratic-equations"]);
const FIXTURES = new Set(["m2-acceptance", "isolation-probe", "submit-practice", "smoke"]);
const isFixture = (slug) => FIXTURES.has(slug) || /^(m2-|isolation-|test-|fixture-)/.test(slug);

function fail(message) {
  console.error("REFUSING:", message);
  process.exit(1);
}

const MODE = process.argv.includes("--publish") ? "publish"
  : process.argv.includes("--stage") ? "stage"
  : process.argv.includes("--dry-run") ? "dry-run" : null;
if (!MODE) fail("pass --dry-run, --stage (submit for review) or --publish (publish approved revisions)");

const prodUrl = process.env.DATABASE_URL;
const devUrl = process.env.DEV_DATABASE_URL;
if (!prodUrl) fail("DATABASE_URL (production) is not set");
if (!devUrl) fail("DEV_DATABASE_URL (read-only source) is not set");
if (prodUrl === devUrl) fail("DATABASE_URL and DEV_DATABASE_URL are the same");
if (prodUrl.includes(DEV_BRANCH_MARKER)) fail("DATABASE_URL points at the development branch");

const mask = (url) => url.replace(/:\/\/[^@]+@/, "://***@").replace(/([?&]password=)[^&]*/, "$1***");

const dev = new pg.Client({ connectionString: devUrl, ssl: { rejectUnauthorized: true } });
const prod = new pg.Client({ connectionString: prodUrl, ssl: { rejectUnauthorized: true } });
try { await dev.connect(); await prod.connect(); } catch (error) { fail(`could not connect: ${error.message}`); }

async function identityOf(client) {
  const { rows: [row] } = await client.query(`
    select current_database() as db, current_user as usr,
           coalesce(host(inet_server_addr()), 'pooled') as server`);
  let system = null;
  let branch = null;
  try { system = (await client.query("select system_identifier::text as id from pg_control_system()")).rows[0]?.id ?? null; } catch { /* managed role may lack this */ }
  for (const setting of ["neon.branch_id", "neon.branch"]) {
    try { branch = (await client.query("select nullif(current_setting($1, true), '') as b", [setting])).rows[0]?.b ?? branch; } catch { /* not exposed on this role */ }
    if (branch) break;
  }
  const tables = (await client.query("select table_schema || '.' || table_name as t from information_schema.tables where table_schema = 'academy'")).rows.map((r) => r.t);
  return { ...row, system, branch, tables };
}

const prodIdentity = await identityOf(prod);
const devIdentity = await identityOf(dev);
const problems = verifyConnectionIdentity({ prodUrl, devUrl, prodIdentity, devIdentity });
if (problems.length) fail(`identity verification failed: ${problems.join("; ")}`);

// Staff gates differ by mode: dry-run is read-only and needs no active staff; staging needs an
// active teacher; publishing is gated per lesson by a genuine approval from an active reviewer or
// admin who is neither author nor owner. No account is ever created, activated or changed here.
const staffRows = (await prod.query("select role, active from academy.staff")).rows;
const staff = summariseStaff(staffRows);
const teacher = MODE === "stage"
  ? (await prod.query("select id, auth_subject from academy.staff where role='teacher' and active order by id limit 1")).rows[0]
  : null;

console.log(JSON.stringify({
  mode: MODE,
  production: { database: prodIdentity.db, role: prodIdentity.usr, server: prodIdentity.server, neonEndpoint: neonEndpointOf(prodUrl), branch: prodIdentity.branch ?? "not reported", sameClusterSystemId: prodIdentity.system === devIdentity.system, schemaTables: prodIdentity.tables.length, masked: mask(prodUrl) },
  development: { database: devIdentity.db, role: devIdentity.usr, server: devIdentity.server, neonEndpoint: neonEndpointOf(devUrl), branch: devIdentity.branch ?? "not reported", schemaTables: devIdentity.tables.length, masked: mask(devUrl) },
  staff,
}, null, 2));

const staffProblems = staffGateProblems(MODE, staff);
if (staffProblems.length) fail(staffProblems.join("; "));

async function latestMap(client) {
  const rows = (await client.query(`
    select l.slug, r.content, r.version, coalesce(e.action, 'draft') as state
    from academy.lessons l
    join lateral (
      select id, version, content from academy.revisions where lesson_id = l.id order by version desc limit 1
    ) r on true
    left join lateral (
      select action from academy.review_events where revision_id = r.id order by id desc limit 1
    ) e on true
    order by l.slug
  `)).rows;
  const map = {};
  for (const row of rows) map[row.slug] = { content: row.content, version: row.version, state: row.state };
  return map;
}

async function reportCounts(client, label) {
  const latest = await latestMap(client);
  const states = {};
  const bySubject = {};
  const unmapped = [];
  for (const [slug, row] of Object.entries(latest)) {
    states[row.state] = (states[row.state] ?? 0) + 1;
    const subject = MAPPED.get(slug);
    if (subject) {
      bySubject[subject] ??= { lessons: 0, states: {} };
      bySubject[subject].lessons += 1;
      bySubject[subject].states[row.state] = (bySubject[subject].states[row.state] ?? 0) + 1;
    } else unmapped.push({ slug, state: row.state, version: row.version });
  }
  const publicCount = (await client.query("select count(*)::int as n from academy.public_lessons")).rows[0].n;
  const mappedPresent = PUBLISH.filter((item) => Object.hasOwn(latest, item.slug));
  const mappedMissing = PUBLISH.filter((item) => !Object.hasOwn(latest, item.slug)).map((item) => ({ slug: item.slug, subject: item.subject }));
  console.log(JSON.stringify({ label, totals: { lessons: Object.keys(latest).length, states, publicLessons: publicCount, mappedSlugs: PUBLISH.length, mappedPresent: mappedPresent.length, mappedMissing: mappedMissing.length }, bySubject, mappedMissing, unmapped }, null, 2));
  return { latest, states, bySubject, unmapped, publicCount, mappedMissing };
}

if (MODE === "dry-run") {
  const prodNow = await latestMap(prod);
  const devNow = await latestMap(dev);
  const actions = planStaging(PUBLISH, devNow, prodNow);
  const summary = summarisePlan(actions);
  const bySubject = {};
  for (const item of actions) {
    bySubject[item.subject] ??= {};
    bySubject[item.subject][item.action] = (bySubject[item.subject][item.action] ?? 0) + 1;
  }
  console.log(JSON.stringify({ plan: "dry-run (no writes)", summary, bySubject,
    wouldWrite: actions.filter((a) => ["stage", "restage"].includes(a.action)).map((a) => `${a.slug} (${a.action}${a.previousState ? `, was ${a.previousState}` : ""})`),
    skipped: actions.filter((a) => !["stage", "restage"].includes(a.action)).map((a) => ({ slug: a.slug, action: a.action })),
  }, null, 2));
  await reportCounts(prod, "production");
} else if (MODE === "stage") {
  const prodNow = await latestMap(prod);
  const devNow = await latestMap(dev);
  const actions = planStaging(PUBLISH, devNow, prodNow);
  console.log("plan:", JSON.stringify(summarisePlan(actions)));

  for (const item of actions) {
    if (!["stage", "restage"].includes(item.action)) continue;
    if (isFixture(item.slug)) { console.warn("skip fixture:", item.slug); continue; }
    if (WITHHELD.has(item.slug)) { console.warn("skip withheld (superseded):", item.slug); continue; }
    const source = devNow[item.slug];
    const existing = await prod.query("select id from academy.lessons where slug=$1", [item.slug]);
    const lessonId = existing.rows[0]?.id ?? randomUUID();
    if (!existing.rows[0]) {
      await prod.query("begin");
      await prod.query("insert into academy.lessons(id, slug, owner_id) values ($1,$2,$3)", [lessonId, item.slug, teacher.id]);
      await prod.query("commit");
    }
    const version = (await prod.query("select coalesce(max(version),0)+1 as v from academy.revisions where lesson_id=$1", [lessonId])).rows[0].v;
    const revisionId = randomUUID();
    await prod.query("begin");
    try {
      await prod.query(
        "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,$3,$4,$5)",
        [revisionId, lessonId, version, teacher.id, JSON.stringify(source.content)],
      );
      await prod.query(
        `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
         values ($1,$2,$3,$4,'https://www.waecnigeria.org/')`,
        [revisionId, item.exam, item.edition, item.objective],
      );
      await prod.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [teacher.auth_subject, revisionId, "submitted", "", null]);
      await prod.query("commit");
      console.log("staged for review:", item.slug, "v" + version, item.action);
    } catch (error) {
      await prod.query("rollback").catch(() => {});
      fail(`staging ${item.slug} failed: ${error.message}`);
    }
  }

  // Idempotency proof: recompute the plan against the production state we just wrote.
  const after = await latestMap(prod);
  const remaining = planStaging(PUBLISH, devNow, after);
  const pendingWrites = remaining.filter((a) => ["stage", "restage"].includes(a.action));
  console.log("after staging:", JSON.stringify(summarisePlan(remaining)));
  if (pendingWrites.length) fail(`staging not idempotent: ${pendingWrites.length} lessons still pending`);
  await reportCounts(prod, "production");
} else if (MODE === "publish") {
  let published = 0;
  for (const item of PUBLISH) {
    if (isFixture(item.slug)) { console.warn("skip fixture:", item.slug); continue; }
    if (WITHHELD.has(item.slug)) { console.warn("skip withheld (superseded):", item.slug); continue; }
    const { rows: [approved] } = await prod.query(
      `select r.id, r.version, s.auth_subject
       from academy.lessons l
       join lateral (select * from academy.revisions where lesson_id=l.id order by version desc limit 1) r on true
       join lateral (select * from academy.review_events where revision_id=r.id order by id desc limit 1) e on true
       join academy.staff s on s.id=e.actor_id
       where l.slug=$1 and e.action='approved'
         and s.active and s.role IN ('reviewer','admin') and s.id<>r.author_id and s.id<>l.owner_id`,
      [item.slug],
    );
    if (!approved) { console.warn("not approved yet:", item.slug); continue; }
    await prod.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [
      approved.auth_subject, approved.id, "published", "", null,
    ]);
    published++;
    console.log("published", item.slug, "v" + approved.version);
  }
  console.log({ published });
  await reportCounts(prod, "production");
}

const fixtures = await prod.query("select count(*)::int as n from academy.lessons where is_fixture").then((r) => r.rows[0].n).catch(() => null);
console.log("fixtures_in_production:", fixtures);
await dev.end();
await prod.end();
