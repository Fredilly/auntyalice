/**
 * Read-only reconciliation of an Academy database against the five WAEC maps.
 * Prints: identity (no secrets), state totals, per-subject lesson counts, mapped slugs
 * missing a lesson, and unmapped legacy lessons (reported, never deleted).
 *
 *   DATABASE_URL=<url> node scripts/reconcile-content.mjs
 */
import pg from "pg";
import { WAEC_MATHS } from "./waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "./waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "./waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "./waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "./waec-chemistry-syllabus.mjs";

const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is required"); process.exit(1); }

const host = (() => { try { return new URL(url).host; } catch { return "unparseable"; } })();
const masked = url.replace(/:\/\/[^@]+@/, "://***@");

const MAPS = { mathematics: WAEC_MATHS, english: WAEC_ENGLISH, biology: WAEC_BIOLOGY, physics: WAEC_PHYSICS, chemistry: WAEC_CHEMISTRY };
const slugToSubject = new Map();
const objectiveCount = {};
for (const [subject, map] of Object.entries(MAPS)) {
  const items = map.flatMap((s) => s.items);
  objectiveCount[subject] = items.length;
  for (const item of items) if (item.slug && !slugToSubject.has(item.slug)) slugToSubject.set(item.slug, subject);
}

const client = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await client.connect();

const identity = (await client.query(`
  select current_database() as db, current_user as usr,
         coalesce(inet_server_addr()::text, 'pooled') as server_addr,
         (select count(*)::int from academy.staff where active) as active_staff,
         (select count(*)::int from academy.staff where active and role='teacher') as teachers,
         (select count(*)::int from academy.staff where active and role='reviewer') as reviewers,
         (select count(*)::int from academy.staff where active and role='admin') as admins,
         (select count(*)::int from academy.staff where not active and role='teacher') as inactive_teachers,
         (select count(*)::int from academy.staff where not active and role='reviewer') as inactive_reviewers
`)).rows[0];

// Staff configuration, without printing the identities themselves. subject_kind exposes the
// provisioning shape (staff:-prefixed vs bare email vs dev/test) so duplicate rows can be spotted.
const staffProfile = (await client.query(`
  select s.role, s.active,
         case when s.auth_subject ~ '^(dev:|test:)' then 'dev/test'
              when s.auth_subject ilike 'staff:%' then 'staff-prefixed'
              else 'bare' end as subject_kind,
         (select count(*)::int from academy.lessons l where l.owner_id = s.id) as lessons_owned,
         (select count(*)::int from academy.lessons l where l.owner_id = s.id and l.published_revision_id is not null) as published_owned,
         (select count(*)::int from academy.revisions r where r.author_id = s.id) as revisions_authored
  from academy.staff s
  order by s.role, s.active desc, s.id
`)).rows;

const rows = (await client.query(`
  select l.slug, false as is_fixture, r.version, coalesce(e.action,'draft') as state,
         r.content->>'title' as title
  from academy.lessons l
  join lateral (select id, version, content from academy.revisions where lesson_id=l.id order by version desc limit 1) r on true
  left join lateral (select action from academy.review_events where revision_id=r.id order by id desc limit 1) e on true
  order by l.slug
`)).rows;

const published = (await client.query("select count(*)::int n from academy.public_lessons")).rows[0].n;
const publishedSlugs = (await client.query("select slug from academy.public_lessons order by slug")).rows.map((r) => r.slug);

const states = {};
const bySubject = {};
const mappedMissing = [];
const unmapped = [];
for (const row of rows) {
  states[row.state] = (states[row.state] ?? 0) + 1;
  const subject = slugToSubject.get(row.slug);
  if (subject) {
    bySubject[subject] ??= { lessons: 0, states: {} };
    bySubject[subject].lessons += 1;
    bySubject[subject].states[row.state] = (bySubject[subject].states[row.state] ?? 0) + 1;
  } else {
    unmapped.push({ slug: row.slug, title: row.title, state: row.state, version: row.version, fixture: row.is_fixture });
  }
}
for (const slug of slugToSubject.keys()) {
  if (!rows.some((r) => r.slug === slug)) mappedMissing.push(slug);
}

console.log(JSON.stringify({
  identity: { host, database: identity.db, user: identity.usr, server: identity.server_addr,
    activeStaff: { total: identity.active_staff, teachers: identity.teachers, reviewers: identity.reviewers, admins: identity.admins },
    inactiveStaff: { teachers: identity.inactive_teachers, reviewers: identity.inactive_reviewers } },
  staffProfile,
  totals: { lessons: rows.length, states, publicLessons: published, mappedSlugs: slugToSubject.size, objectives: objectiveCount },
  bySubject,
  mappedMissing,
  unmapped,
  publishedSlugs,
  connection: masked.replace(/\/\/\*\*\*@.*$/, "//<redacted-host>"),
}, null, 2));

await client.end();
