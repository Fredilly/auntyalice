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
await c.end();
