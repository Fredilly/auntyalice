# Roadmap — Aunty Alice

Long-term product strategy: what the product is for, and what "done" means at each stage. It does
not track current state (`STATUS.md`) or list the next task (`NEXT.md`).

---

## What this product is

A school website parents can trust, plus a free exam-preparation Academy that works on a Nigerian
3G connection, plus the publishing workflow that lets the school's own teachers keep it true.
Anything that does not serve one of those three is out of scope, however interesting.

## The constraint that shapes everything

**Nobody has approved a single lesson.** 84 authored, 0 published. The bottleneck is not content,
design or infrastructure — it is academic review and publication, and every milestone below is
ordered around that fact.

---

## Curriculum completion standard

A subject is measured against its WAEC syllabus map (`scripts/waec-<subject>-syllabus.mjs`), never
against its own lesson count. `node scripts/curriculum-status.mjs` prints the table and exits 1
if a map names a lesson that does not exist.

**A subject is finished when all three hold:**
1. **Written** — every item in the map has a lesson slug (100%).
2. **Map validated** — a subject teacher has signed off the map itself; until then it is a
   first-pass reading of the WAEC structure.
3. **Published** — those lessons are approved and published in production, not just submitted.

| Subject | Written | Remaining |
|---|---|---|
| Mathematics | 46/46 | — |
| English Language | 38/38 | — |
| Biology | 30/30 | — |
| Physics | 40/40 | — |
| Chemistry | 29/29 | — |

## Milestones

### M0 · Foundation — *complete*
Repository, Next/OpenNext on Workers, CI, custom domain, private media bucket, database
provisioning, Cloudflare Access on `/staff` and `/api/staff`.

**Met:** deploys from `main`; anonymous requests to `/staff/*` and `/api/staff/*` redirect to
one-time PIN; the owner reaches the staff area.

### M1 · Public product — *substantially complete, one gap*
Homepage, Primary, Secondary, Admissions with enquiry, School Life, Academy discovery, six labelled
preview lessons, CBT, past papers, diagnostic.

**Production holds 80 submitted lessons and 0 published** (verified externally, 7 Dec). The content
is loaded; the gap is approval. Until one lesson is approved and published, the Academy shows only
its labelled demos.

**Completion criteria**
- Any published lesson is reachable at its URL, in its subject listing, in search and in a practice
  paper — all four, without the preview banner.
- A parent completes the enquiry journey and the school receives it.
- No public page shows a placeholder or an empty shelf to a first-time visitor.

### M2 · Publishing workflow — *built, import complete, unproven end to end*
Draft → submit → independent review → approve → publish, with revision-specific approval, role
separation (a teacher cannot approve; a reviewer cannot approve their own work), audit trail, and a
publishing script that refuses anything unreviewed.

**Completion criteria**
- One lesson reviewed, approved and published by two different people, with the audit trail showing
  both.
- Revocation proven: deactivating a staff row refuses them at `/staff/review` and `/api/staff/me`.
- A teacher who has never seen the code can submit and see it reviewed.

### M3 · Curriculum — *all five subjects written*
Mathematics 46/46, English 38/38, Biology 30/30, Physics 40/40 and Chemistry 29/29 WAEC
objectives. Measured against objective maps in `scripts/waec-*-syllabus.mjs`, never against
lesson counts.

**Completion criteria**
- Written coverage reaches 100% in each subject, including the 6 Oral English objectives.
- Oral lessons are text-based for now; teacher recordings can be added later as enrichment.
- Every objective points at a lesson that is **reviewed**, not merely written.
- The practice bank draws only from published content and holds enough for a full paper.

### M4 · School operations — *not started*
Shop catalogue and orders, parent/student portal, School Ledger integration, payments.

**Deliberately unbuilt.** These need information only the school can supply: stock and prices,
current record-keeping practice, and who may see a pupil's record. Building them now would produce
confident software solving an imagined problem.

**Gate:** M1–M3 complete, plus written answers on ledger/payment workflow and data ownership.

### M5 · Growth — *not started*
NECO/BECE/Common Entrance, JAMB, mastery tracking, competitions, moderated Q&A, partnerships.

**Gate:** three subjects genuinely published and reviewed, with evidence students use them.

---

## Ecosystem coverage

| Area | State | Milestone |
|---|---|---|
| Institutional site + admissions | Built; enquiry delivery unverified | M1 |
| Primary / Secondary experiences | Built; copy awaiting school facts | M1 |
| Academy discovery, search, subjects | Built; empty until publication | M1 |
| Interactive lessons, figures, practice | Built; 6 public demos | M1 |
| CBT, mock, past papers, diagnostic | Built; bank limited to published content | M3 |
| Teacher / reviewer publishing | Built; production unproven | M2 |
| Library / shop | Page exists; no catalogue, no orders | M4 |
| Parent / student portal | Not built | M4 |
| Admin, payments, School Ledger | Not built | M4 |
| Infrastructure, security, accessibility | Solid: Access, allowlisted media, CI gates | ongoing |

---

## Dependencies

**Owner decisions outstanding**
1. Approve the first lesson — blocks M1 and M2.
2. A second human for review: separation is enforced in code, but today one person holds both roles.
3. Teacher recordings for Oral English (optional enrichment — text lessons already cover the Oral objectives; see `docs/ORAL-RECORDING-PACK.md`).
4. Answers on ledger/payment workflow before any portal or shop-order work.
5. Redistribution rights, only if past-paper text is ever hosted rather than linked.

**External**
- School facts: verified staff names, fees policy, consented photographs, club list.
- Teacher time for review and recording.

---

## Delivery principles

1. **Publish before authoring.** A reviewed lesson is worth ten unreviewed ones. No new lesson
   batches until the queue is moving.
2. **Journeys, not features.** "A parent can enquire and the school replies" beats "admissions form
   built".
3. **Coverage against syllabus objectives**, never lesson counts.
4. **No new infrastructure** without a defect that requires it.
5. **Claims are verified or labelled.** Not fetched, clicked or queried means not reported as
   working.

## Judgement calls recorded

- **Content sequencing was wrong.** 84 lessons were written before one had been published end to
  end. The material is not wasted, but it is unverified, and the Academy has looked broken for
  weeks. Corrected by making publication the critical path.
- **The issue tracker describes a bigger product than exists.** Issues #14–#16 assume a portal,
  payments and national growth; none should be worked before M1–M3 are real.
- **Biology is a sample, not a subject.** Nine objectives mapped, one lesson written. It stays out
  of the active plan.
- **Teacher Studio authoring UI is parked.** The existing flow can onboard a teacher once M2 is
  proven; a richer editor is not on the critical path.
- **Public design is frozen.** It passed a four-width production check; further visual work is a
  decision, not a routine cycle.
