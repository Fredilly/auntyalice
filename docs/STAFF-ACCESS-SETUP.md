# Staff access: Cloudflare Access on auntyalice.school

## What I verified today

| Check | Result |
|---|---|
| `auntyalice.school` resolves | ✅ Cloudflare edge (`2606:4700:…`), `server: cloudflare` |
| Root serves the school site | ✅ `200`, `<title>Aunty Alice Schools` |
| `/staff/review` | ❌ `403` — **our own guard**, not an Access challenge |
| Access challenge headers (`cf-access`, redirect to `*.cloudflareaccess.com`) | ❌ none — Access is **not** configured |
| `CF_ACCESS_TEAM_DOMAIN` / `CF_ACCESS_AUD` in the Worker | ❌ absent (no Cloudflare API token on this host, so unverifiable from here — but the 403 shape proves the app receives no JWT) |

So the domain architecture you asked for already exists: the custom domain is live and routing to
the Worker, and `/staff` is protected by application code that rejects requests without a signed
Access assertion. What is missing is the **Access application itself** — the thing that issues
that assertion.

## The three changes that need your authorization

### 1. Create the Access application (Zero Trust → Access → Applications)

- Type: **Self-hosted**
- Name: `Aunty Alice staff`
- Domain: `auntyalice.school`, path **`staff`** (i.e. `auntyalice.school/staff*`)
- Session duration: 8 hours
- Identity providers: **One-time PIN** (email) to begin with. Google or Microsoft can be added
  later without changing the application.
- Policy: `allow` where **emails** are on the staff list. Emails are collected by Access, and each
  teacher or reviewer gets their own — no shared password, ever.

Free tier covers up to 50 users; nothing here requires a paid plan.

### 2. Copy two values into the Worker

From the application page:

- `CF_ACCESS_TEAM_DOMAIN` — e.g. `https://<team>.cloudflareaccess.com` (from Zero Trust settings)
- `CF_ACCESS_AUD` — the application's Audience Tag

Set them as Worker secrets (Dashboard → Workers → `auntyalice` → Settings → Variables, or
`wrangler secret put`). The code already validates `iss`, `aud`, `exp`, `nbf` and the RS256
signature against the team's JWKS — no code change is needed once these exist.

**Do not** set `STAFF_DEV_IDENTITY` in production; `app/lib/identity.mjs` throws if you try.

### 3. Add the staff rows

```sql
-- production database, one row per person
insert into academy.staff (id, auth_subject, role, active)
values (gen_random_uuid(), 'staff:emenike.oliver@<school-domain>', 'teacher', true),
       (gen_random_uuid(), 'staff:jonah@<school-domain>', 'reviewer', true);
```

`auth_subject` must match the email Access returns. Role is enforced **server-side**: a teacher
can create and submit; only a reviewer who is not the author can approve. That rule lives in
`academy.advance_review` and in the review routes, not in the UI.

## What happens the moment those three are done

1. `/staff` redirects to the Access login, you enter your email, receive a PIN, and land in the
   studio.
2. `/staff/review` lists submitted revisions instead of returning 403.
3. Approving a revision records an event with your identity as the actor.
4. `node scripts/publish-production-content.mjs --publish` publishes only revisions whose latest
   event is an approval by an active reviewer who is not the author.

## What I still cannot verify from this host

No Cloudflare API token exists here, so I cannot read the current Access configuration, confirm
whether an application was already created for this hostname, or set the secrets. I can verify
the *result* the moment it exists: the redirect shape, the JWT validation, the 403 for anonymous
requests, and the full review-to-publish path.

## Not doing

- No tunnels, no shared passwords, no development identity in production.
- No DNS changes: the record already resolves and serves the site.
- No new services: Access is part of the existing Cloudflare account.
