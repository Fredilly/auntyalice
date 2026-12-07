# Roadmap

This file is the queue. Not a record of what happened — a list of what is next, in order, with an
owner and a checkable definition of done. A cycle that cannot name the item it advanced is not
progress.

## How this is used

- **One item in progress at a time.** No second workstream until the current one is merged and
  verified.
- Every item has an **owner**: `me` (Hermes), `owner` (Fred), or `blocked` on something external.
- **Done is checkable** — a request, a database read, a browser. Not a passing build.
- Work asked for out of order is **appended here**, not jumped.
- Reports start with the item number.

History lives in `STATUS.md`. Acceptance detail lives in `PRODUCT-ACCEPTANCE.md`. Neither belongs
here.

## Where we actually stand

| Fact | Number | Source |
|---|---|---|
| Mathematics coverage vs WAEC Core | **46/46**, 0 partial, 0 missing | `node scripts/waec-maths-audit.mjs` |
| English coverage vs WAEC syllabus | **32/38**, 6 missing (all Oral) | `node scripts/waec-english-audit.mjs` |
| Lessons authored (development) | **84** | `academy.lessons` |
| Lessons approved by a named teacher | **0** | `academy.review_events` |
| Lessons published in production | **0** | production branch |
| Public lesson pages in production | 6 labelled demos | `/learn` |
| Owner access to the review queue | **working** | `/staff/review` |

Coverage is not approval. Every number above measures what we wrote.

---

## Queue

### 1. Publish one lesson end to end — `owner`, then `me`
Every content item is blocked behind a single proven publication.
**Done when:** an approved revision is published; the lesson URL returns 200 without the preview
banner; the lesson appears in its subject listing, in search, and in the practice paper.
**Next action:** owner approves one Mathematics revision in `/staff/review`; I run
`publish-production-content.mjs` and verify the four surfaces.

### 2. Import the curriculum into production — `me`
Production has zero lessons; 84 exist only in development.
**Done when:** Mathematics (46 objectives) and English (32 written) exist in production as
SUBMITTED revisions, deduplicated, with syllabus mappings, and counts match development.
**Not in scope:** publishing. That is item 1, repeated per lesson, by a reviewer.

### 3. Review the Mathematics set — `owner`
**Done when:** every lesson has an approval or a change request from a named reviewer, and every
change request is applied or the lesson withdrawn.

### 4. Empty-Academy message — `me`
A student opening `/learn` sees subjects with nothing in them and reads that as broken.
**Done when:** `/learn` and each subject page say what *is* available and what is awaiting review,
without listing empty shelves.

### 5. Verify admissions enquiry delivery — `me`
**Done when:** one enquiry is submitted in production and confirmed received at the school's
address — or the form is hidden until it can be.

### 6. Oral English — `blocked`
Six objectives cannot be taught honestly without audio.
**Blocked on:** a teacher recording the 22 scripted items in `docs/ORAL-RECORDING-PACK.md`.
**Done when:** recordings replace the synthesised demonstrations, a reviewer signs the manifest's
review line, and the six objectives move from missing to covered.

### 7. Subject expansion — `paused`
Not started, deliberately. No new subject until items 1–3 are done for Mathematics and English.

---

## Deliberately not on the queue

- **Infrastructure.** The pipeline works. It has already cost too many cycles.
- **Teacher Studio authoring UI.** Invisible to parents; nothing is blocked by its absence.
- **More lessons.** 84 written, 0 reviewed is not a content shortage.

## Limitations we are living with, for now

- Preview lessons are readable only with a staff identity; six demos are public and labelled.
- The practice bank holds 30 questions while only demos are public. It grows as lessons publish.
- No photographs, verified staff names or fees — waiting on the school.
