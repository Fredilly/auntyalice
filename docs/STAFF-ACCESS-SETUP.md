# Cloudflare Access — setup checklist for auntyalice.school

Everything here uses the existing domain and Worker. No paid tier, no DNS change, no tunnel.

## What is already true

| Check | Result |
|---|---|
| `auntyalice.school` | live on Cloudflare, serving the Worker, `<title>Aunty Alice Schools` |
| `/staff/review` | `403` from our own guard — no Access challenge exists yet |
| Staff pages | guarded in code (`app/lib/identity.mjs`) |
| Staff APIs | every route establishes an actor via `resolveActor`, `readCurrentSessionActor` or `me`, except **session** (creates the cookie) and **logout** (clears it) — asserted by `tests/staff-api-guard.test.mjs` |

## 1. Create the Access application

Zero Trust → **Access → Applications → Add an application → Self-hosted**

| Field | Value |
|---|---|
| Application name | `Aunty Alice staff` |
| Session duration | `8 hours` |
| Public hostname | `auntyalice.school` |
| Path | `staff` — this protects `/staff` and everything under it |
| Second application (APIs) | same hostname, path `api/staff` — protects callers that never load a page |

Two applications rather than one broad rule, so a change to the page policy cannot silently
widen API access.

## 2. Identity provider

Zero Trust → **Settings → Authentication → Login methods → Add new**

- Choose **One-time PIN**. It needs no external account, costs nothing, and issues a per-person
  identity from an email address.
- Google or Microsoft can be added later without touching the applications.

## 3. Allow policy (one per application)

Access → application → **Policies → Add a policy**

| Field | Value |
|---|---|
| Policy name | `Aunty Alice staff` |
| Action | `Allow` |
| Include | **Emails** — one row per person, e.g. `emenike.oliver@…`, `jonah@…` |

No group, no shared mailbox, no catch-all domain rule. Each reviewer's email appears in the audit
trail of every approval they sign.

## 4. Where to get the two values

- **Team domain:** Zero Trust → Settings → Custom Pages / **Team domain** —
  `https://<team-name>.cloudflareaccess.com`
- **Application AUD:** Access → the application → **Overview → Application Audience (AUD) Tag**

## 5. Where to put them

Cloudflare dashboard → Workers & Pages → **auntyalice** → Settings → **Variables and Secrets** →
add two **encrypted** secrets:

```
CF_ACCESS_TEAM_DOMAIN = https://<team-name>.cloudflareaccess.com
CF_ACCESS_AUD         = <aud-tag>
```

Do this for both applications if the AUD differs — the API application's AUD can be set as
`CF_ACCESS_AUD_API` if you prefer strict separation; the code currently validates one AUD, so
simplest is to reuse the same application for `staff` and `api/staff` unless you want them split.

**Never** set `STAFF_DEV_IDENTITY` in production: `app/lib/identity.mjs` throws if it sees it
under `NODE_ENV=production`.

## 6. Provision people and roles

Production database, one row per person:

```sql
insert into academy.staff (id, auth_subject, role, active) values
  (gen_random_uuid(), 'staff:emenike.oliver@<school-domain>', 'teacher',  true),
  (gen_random_uuid(), 'staff:jonah@<school-domain>',          'reviewer', true);
```

`auth_subject` **must** equal the email Access returns, prefixed `staff:`. Role is enforced
server-side:

- teacher — create, edit, submit; cannot approve.
- reviewer — sees the queue, approves or requests changes; cannot approve their own work.
- `active = false` revokes access without deleting history.

## 7. Verification, in order

1. **Anonymous rejection** — `curl -I https://auntyalice.school/staff/review` → 302 to
   `*.cloudflareaccess.com`, and `curl -I https://auntyalice.school/api/staff/me` → same.
2. **Authenticated page** — open `https://auntyalice.school/staff` in a browser, enter your email,
   receive the PIN, land on the studio.
3. **Role isolation** — sign in as the teacher: the review queue must be absent or refuse. Sign in
   as the reviewer: approve must be available, and their own authored lesson must be refused.
4. **Revision-specific approval** — approve v3 of a lesson and confirm v1 and v2 remain untouched
   and unapproved.
5. **Publication** — `node scripts/publish-production-content.mjs --dry` then `--publish`; the
   lesson appears at `/learn/lesson/<slug>`, in its subject listing, in search and in the practice
   bank (add its slug to `app/lib/preview-designation.mjs` only if it is a designated demo —
   publication makes that unnecessary).

## What I cannot do from this host

No Cloudflare API token exists here: I cannot create the application, read the AUD, or set the
secrets. I can verify every one of the five steps above within minutes of the secrets existing,
and I will not report a step as passed until the HTTP response proves it.
