# Status — verified state

Everything here was checked against the system on **6 December 2026**. Claims are paired with the
command or URL that produces them. Previous reports are not evidence.

## Product

| Item | State | Evidence |
|---|---|---|
| Public site (`/`, `/primary`, `/secondary`, `/admissions`, `/school-life`) | 200, rendered | `curl -o /dev/null -w "%{http_code}"` |
| Academy discovery (`/learn`, `/learn/subjects`, `/learn/waec/*`) | 200 | same |
| Subject aliases (`/learn/waec/english`) | 200 since #135 | same |
| Public lesson pages | 6 labelled demos; everything else 404 | `/learn?` listing |
| CBT (`/learn/exam`), mock (`/learn/mock`), past papers, diagnostic | 200 | same |
| Shop | page exists, no catalogue, no orders | `app/shop` |
| Portal, clubs, news | **not built** (404) | `app/` has no route |

## Staff and publishing

| Item | State | Evidence |
|---|---|---|
| Cloudflare Access on `/staff/*` and `/api/staff/*` | working | anonymous → 302 to `article6.cloudflareaccess.com` |
| Owner sign-in | working | owner confirmed 6 Dec |
| Review queue reachable | working | `/staff/review` after provisioning |
| Role separation | enforced in code | `advance_review` refuses author; teacher→review approval raises "Independent reviewer required" |
| Revision-specific approval | proven on development | audit rows: submitted by teacher, approved by reviewer, one revision only |
| **Publication in production** | **not done** | production has 0 published lessons |
| Permission revocation | **unproven** | needs N5 |

## Curriculum

| Subject | Coverage | Evidence |
|---|---|---|
| Mathematics | 46/46 objectives, 0 missing | `node scripts/waec-maths-audit.mjs` |
| English | 32/38, 6 Oral missing | `node scripts/waec-english-audit.mjs` |
| Biology | 9 mapped, 1 lesson — a sample, not a subject | `scripts/curriculum-maps.mjs` |
| Lessons authored (dev) | 84 | `academy.lessons` |
| Lessons reviewed by a human | **0** | `academy.review_events` |

## Engineering

| Item | State |
|---|---|
| Unit tests | 160 pass |
| Browser gates | preview lessons at 320/360/390 in Chromium and WebKit |
| Route sweep | every exam and subject fetched over HTTP; recovery page detected by marker |
| Typecheck / build | 0 errors / exit 0 |
| Deployment | Workers Builds on `main`, custom domain `auntyalice.school` |

## Blockers, ranked

1. **No human has approved a lesson.** Nothing can publish, so the Academy stays empty. Owner action, one click (N1).
2. **One person holds both roles.** Separation is enforced but untested against a genuine second identity.
3. **Revocation unproven** (N5) — do not onboard a real teacher before it is.
4. **Enquiry delivery unverified** — the form renders and validates; nobody confirmed receipt.
5. **Oral English blocked** on recordings.

## Documentation debt cleared in this pass

- `ROADMAP.md` rewritten: it held three near-identical Mathematics sections and two contradictory coverage figures (22/46 and 46/46).
- This file replaced a 1,300-line append log with a verified snapshot.
- `NEXT.md` created so the queue is separate from strategy and from history.
- `PRODUCT-ACCEPTANCE.md` remains the per-feature evidence matrix and is still accurate.
