# Reviewer onboarding (production)

Publishing is refused unless a lesson carries an approval from an **active reviewer** who is
neither the author nor the lesson owner. That is a safeguard, not a formality: it is why the
36 reviewed lessons in development cannot be published until a real reviewer exists in
production.

## 1. Create the reviewer identity

Production branch, owner connection (`psql "$PROD_DATABASE_URL"`):

```sql
-- teacher (author)
insert into academy.staff (id, auth_subject, role, active)
values (gen_random_uuid(), 'staff:emenike.oliver@<school-domain>', 'teacher', true)
on conflict (auth_subject) do nothing;

-- reviewer (independent)
insert into academy.staff (id, auth_subject, role, active)
values (gen_random_uuid(), 'staff:jonah@<school-domain>', 'reviewer', true)
on conflict (auth_subject) do nothing;
```

`auth_subject` must match the identity the reviewer signs in with. Check what is configured:

```sql
select auth_subject, role, active from academy.staff order by role;
```

## 2. Confirm the guard refuses the wrong actor

```sql
-- must fail: author approving their own work
select academy.advance_review('staff:emenike.oliver@<school-domain>', '<revision-id>', 'approved', 'self', null);
```

Expect a refusal. If it succeeds, stop and report — the publication guard is broken.

## 3. Stage and publish content

```bash
export DATABASE_URL='<production pooled connection string>'
export DEV_DATABASE_URL='<development connection string>'
node scripts/publish-production-content.mjs --dry      # read-only plan, writes nothing
node scripts/publish-production-content.mjs --stage    # inserts revisions as SUBMITTED
```

`--stage` writes. It creates revisions and submits them; it never approves.

## 4. Review

The reviewer signs in, opens `/staff/review`, reads the lesson, checks the five-item checklist
(accuracy, answer keys, rights, safeguarding, accessibility) and approves or requests changes.

## 5. Publish

```bash
node scripts/publish-production-content.mjs --publish
```

This publishes only revisions whose latest event is an approval by an active reviewer who is
not the author. Anything else stops the run.

## Rolling back

A published lesson is unpublished by a new revision, never by editing the published row.
