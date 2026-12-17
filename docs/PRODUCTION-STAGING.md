# Production staging runbook — WAEC pilot

State on 17 December 2026. This document records what was verified, what was staged, and the
one action that needs the production connection string.

## 1 · Rehearsal: reconciliation against the development branch

`node scripts/reconcile-content.mjs` with the dev `DATABASE_URL`:

- identity: database `neondb`, role `academy_app_dev`, host `ep-curly-term-…` (dev), 2 active staff
  (1 teacher, 1 reviewer) — no production connection string exists on this host.
- totals: **152 lessons** (143 mapped slugs + 5 legacy Maths + 1 oral pilot + 2 fixtures + 1
  superseded draft); 183 objectives mapped; `mappedMissing: []`.
- latest states: submitted 121 · published 28 · approved 1 · draft 2; `public_lessons` 36.
- mapped subject counts and states:

| Subject | Objectives | Mapped lessons | submitted | approved | published |
|---|---|---|---|---|---|
| Mathematics | 46 | 46 | 31 | 0 | 15 |
| English Language | 38 | 33 | 24 | 1 | 8 |
| Biology | 30 | 20 | 19 | 0 | 1 |
| Physics | 40 | 22 | 22 | 0 | 0 |
| Chemistry | 29 | 22 | 22 | 0 | 0 |

Note: `public_lessons` (36) exceeds lessons whose latest revision is `published` (28) because a
lesson can still serve its previously published revision while a newer submitted revision awaits
review. Staging never changes `lessons.published_revision_id` or published revisions.

## 2 · Unmapped legacy content (not deleted)

| Slug | State (dev) | Why |
|---|---|---|
| `angles-and-parallel-lines` | published v2 | superseded by `similar-triangles`; no longer in the map |
| `approximation-and-rounding` | published | superseded by `fractions-and-decimals` |
| `compound-interest` | submitted | covered by `hire-purchase` |
| `probability` | submitted | covered by `combined-probability` |
| `triangles-and-congruence` | submitted | covered by `similar-triangles` |
| `english-vowel-contrasts` | submitted v3 | oral pilot with synthesised audio, not in the map |
| `m2-acceptance`, `isolation-probe` | fixture/draft | test fixtures |
| `solving-quadratic-equations` | draft | explicitly withheld (superseded) |

These are reported by `scripts/reconcile-content.mjs` and the staging script's `--dry-run`;
nothing deletes or rewrites them.

## 3 · Staging tooling

`scripts/publish-production-content.mjs` now supports:

- `--dry-run` — verify both database identities, plan every mapped slug, print the per-subject
  counts and unmapped legacy content. **No writes.**
- `--stage` — insert absent lessons as v1 `submitted`; re-stage a `submitted` lesson whose content
  changed; skip identical already-staged lessons; never replace `approved` or `published`
  revisions. Recomputes the plan after writing and fails unless every candidate is then
  `already-staged` / `preserve-published` / `preserve-approved` (idempotency proof).
- `--publish` — publish only revisions carrying a genuine independent reviewer approval; lessons
  not yet approved are skipped, so one subject can be approved and published on its own.

Identity checks (`scripts/lib/staging-plan.mjs`): requires `DATABASE_URL` and `DEV_DATABASE_URL`
and verifies the exact Neon endpoint-to-branch mapping. Neon production and development branches
share one PostgreSQL cluster (system identifier `7711955725371589550`), so the shared system
identifier is accepted; the endpoint host must instead match:

| Environment | Neon branch | Endpoint |
|---|---|---|
| Production | `br-cool-dew-bej2nnqi` | `ep-steep-wave-bewhdhwc` |
| Development | `br-lucky-cloud-be62md6i` | `ep-curly-term-bev67zfn` |

The guard refuses swapped environments, any other or lookalike endpoint, equal URLs/hosts, the
same database role on both sides, a non-matching branch reported by the server, and a missing
`academy.lessons` table. Production must have one active teacher and one distinct, active
reviewer. Secrets are masked in output. Regression tests in `tests/staging-plan.test.mjs` cover
shared system identifiers, swapped environments, lookalike/incorrect endpoints and wrong roles.

Tests: `tests/staging-plan.test.mjs` covers the 142-remaining plan, idempotent second run,
changed-content restage, preserved approved/published revisions, missing dev source, identity
refusals and per-subject publish skipping.

## 4 · Why production writes have not run

There is no production `DATABASE_URL` on this host (only the development URL in
`~/.config/auntyalice/dev.env`; wrangler is not authenticated either). Neon console access is
held outside this environment, so even a live `--dry-run` (which verifies both identities) cannot
connect. The planner, identity refusals and idempotency are covered by
`tests/staging-plan.test.mjs`; the commands below are the first live step once the production URL
is available. No production row has been written or modified by this work.

### One command to run with the production connection string

In a terminal where the production URL is available (Neon console → project
`ancient-truth-19554780` → production branch `br-cool-dew-bej2nnqi`), run from the repo root:

```bash
cd ~/projects/auntyalice
export DATABASE_URL='<production connection string>'
export DEV_DATABASE_URL='<development read-only connection string>'
node scripts/publish-production-content.mjs --dry-run   # expect: stage 142, preserve-published 1
node scripts/publish-production-content.mjs --stage     # stages 142 as submitted; second run writes nothing
node scripts/publish-production-content.mjs --dry-run   # expect: already-staged 142, preserve-published 1
```

Then in `/staff/review`, filter by subject and batch-approve signed-off subjects, and run:

```bash
node scripts/publish-production-content.mjs --publish
```

## 5 · Review packs

Five shareable A4 PDFs (cover, how to review, syllabus map, every lesson in full with answers and
explanations marked, per-lesson Approve/changes box, subject sign-off sheet):

- `reports/review-packs/mathematics-review-pack.pdf` — 46 objectives, 46 lessons, 129 pages
- `reports/review-packs/english-review-pack.pdf` — 38 objectives, 33 lessons, 93 pages
- `reports/review-packs/biology-review-pack.pdf` — 30 objectives, 20 lessons, 65 pages
- `reports/review-packs/physics-review-pack.pdf` — 40 objectives, 22 lessons, 71 pages
- `reports/review-packs/chemistry-review-pack.pdf` — 29 objectives, 22 lessons, 70 pages

Rebuild with `DATABASE_URL=<dev> node scripts/build-review-packs.mjs`.

## 6 · Unpublished-content isolation (production, HTTP)

- `/learn/lesson/physics-atomic` → **404**
- `/learn/lesson/chemistry-organic` → **404**
- `/learn/lesson/biology-transport` → **404**
- `/learn/lesson/functions-and-relations` (published) → **200**
- `/learn/lesson/english-inference` (designated public demo) → **200**

Only published revisions and the six designated public demos resolve publicly.

## 7 · Remaining blockers

1. **Production connection string** — needed for `--dry-run`, `--stage` and `--publish`. This is the
   only blocker to staging the 142 lessons; the tooling and identity guards are tested.
2. **Academic sign-off** — the five PDF packs need teacher review before batch approval. Approval
   and publication remain human decisions.

## 8 · Production staff gate (17 Dec 2026)

Production was reported through Neon as: 80 lessons (79 awaiting review, 1 published),
1 active administrator, 1 inactive teacher, 0 active reviewers. The staging script stopped at its
pre-check because it required an active teacher and an active reviewer before any mode ran.

Changes:

- `--dry-run` is read-only and now runs with any staff configuration; it prints staff counts
  (active **and** inactive), the 143-slug reconciliation (`mappedPresent`, `mappedMissing`), the
  plan and the unmapped legacy list. No account is created, activated or changed.
- `--stage` requires one active teacher (the SQL function only accepts a submission from an
  active `teacher` who owns the lesson and authored the revision). It no longer requires a
  reviewer; the reviewer is only needed at approval/publish time.
- `--publish` accepts approvals from an active `reviewer` **or** active `admin` who is neither
  author nor owner (matching `advance_review()`); unapproved lessons are skipped so subjects can
  publish independently.
- `scripts/reconcile-content.mjs` adds `staffProfile`: role, active, `subject_kind`
  (`staff-prefixed` / `bare` / `dev/test`), lessons owned, published owned and revisions authored
  — enough to spot duplicate provisioning rows without printing identities.

### Safest resolution for the missing active teacher

The SQL guard is intentional: submission requires an active teacher; approval requires an
independent active reviewer or admin. No row may be fabricated, and reactivating or duplicating an
account is an owner decision.

1. Run the read-only reconciliation to confirm who the inactive teacher is:
   `node scripts/reconcile-content.mjs` (or `publish-production-content.mjs --dry-run`).
   - If the inactive teacher is **`staff-prefixed`** and owns/authoried the existing lessons, it is
     the real teacher identity whose access lapsed: with owner authorisation, re-activate that
     same row (`update academy.staff set active = true where id = ...`) — no new account, no
     duplicate. Then `--stage` works.
   - If the inactive teacher is **`bare`** (the owner-document duplicate `fredilly@gmail.com`
     created before the `staff:` admin row): do **not** re-activate it as the author. Add one
     genuine teacher row for the serving subject teacher with their real school email
     (`on conflict (auth_subject) do nothing`, never a second row for an existing address).
     Leave the old row inactive; it still owns the 79 old lessons and must not be deleted.
2. **Review independence.** The single active admin can technically approve (schema allows it),
   but if the inactive teacher is the same human, admin approval of those 79 lessons would be
   self-review. For genuine independent academic approval, provision one real reviewer (a WAEC
   subject teacher with a real email, role `reviewer`, active) for sign-off of the packs.
3. After the staff decision, run the three staging commands (`--dry-run`, `--stage`, `--dry-run`)
   described in section 4. Nothing in this repository changes permissions itself.
