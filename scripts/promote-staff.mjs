#!/usr/bin/env node
/**
 * Provision or correct a staff identity's role.
 *
 *   DATABASE_URL="<production pooled connection>" node scripts/promote-staff.mjs fredilly@gmail.com admin
 *
 * Roles: teacher (create, edit, submit), reviewer (approve others' work), admin (both).
 * The staff table is the authorisation source of truth, so this is the only supported way to
 * grant review rights — no code change, no bypass.
 */
import pg from "pg";

const [email, role] = process.argv.slice(2);
const ROLES = ["teacher", "reviewer", "admin"];
if (!email || !ROLES.includes(role)) {
  console.error("usage: node scripts/promote-staff.mjs <email> <teacher|reviewer|admin>");
  process.exit(2);
}
const url = process.env.DATABASE_URL;
if (!url) { console.error("DATABASE_URL is required"); process.exit(2); }

const subject = email.startsWith("staff:") ? email : `staff:${email}`;
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();

// Print what database this actually is before changing anything: promoting the wrong branch is
// how a development identity gets review rights in production, or vice versa.
const ident = (await c.query(`select current_database() as db, current_user as role,
  coalesce((select count(*) from academy.lessons), 0) as lessons,
  coalesce((select count(*) from academy.staff), 0) as staff`)).rows[0];
console.log(`database=${ident.db} user=${ident.role} lessons=${ident.lessons} staff=${ident.staff}`);

const existing = (await c.query("select id, role, active from academy.staff where auth_subject = $1", [subject])).rows[0];
if (existing) {
  await c.query("update academy.staff set role = $2, active = true where id = $1", [existing.id, role]);
  console.log(`${subject}: ${existing.role} -> ${role}`);
} else {
  await c.query("insert into academy.staff (id, auth_subject, role, active) values (gen_random_uuid(), $1, $2, true)", [subject, role]);
  console.log(`${subject}: created as ${role}`);
}

const all = (await c.query("select auth_subject, role, active from academy.staff order by role, auth_subject")).rows;
console.table(all);

// Approval audit: who signed what. Empty until a reviewer acts.
const audit = (await c.query(`
  select e.actor_subject, e.action, e.created_at::date as on_date, count(*) as revisions
  from academy.review_events e
  where e.action in ('approved','published','changes_requested')
  group by 1,2,3 order by 3 desc limit 10
`).catch(() => ({ rows: [] }))).rows;
console.log(audit.length ? audit : "no review decisions recorded yet");
await c.end();
