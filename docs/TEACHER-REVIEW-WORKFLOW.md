# Streamlined teacher review workflow (WAEC lessons)

No approval is recorded automatically. A named teacher does the academic judgement; the platform
records who approved which revision.

## Step 1 — Triage (automated, already run)

- `node scripts/audit-academic.mjs` → `reports/academic-audit.md` / `.json`
  classifies all 143 mapped lessons as **ready-for-teacher-review**, **requires-corrections**
  or **incomplete**, with reason codes (answer index out of range, duplicate options, missing
  explanation/worked example, unsupported maths, missing visual on a visual topic, dense paragraph).
- `node scripts/audit-curriculum.mjs` adds structural checks; `node scripts/audit-visuals.mjs`
  tracks diagrams/labs per lesson.
- Current snapshot (this sprint): 121 ready for teacher review · 22 require a missing diagram
  (`missing-visual`) · 0 incomplete. All 22 are visual additions, not wrong answers.

## Step 2 — Subject review pack (teacher-friendly)

- `node scripts/build-review-packs.mjs` → `reports/review-packs/<subject>-review-pack.pdf`.
- Each PDF is self-contained: objectives, taught prose, worked examples, common mistakes, all
  five questions with the correct option marked and explained. Teachers can review on paper or
  in the staff studio.

## Step 3 — Decide in the staff studio (`/staff/review`, Cloudflare Access)

1. Open **Review queue**; filter by subject, state or exception flag (the audit reasons above are
   shown as flags on each lesson).
2. Open a lesson, compare with the pack, then choose **Approve revision** or leave it submitted
   and add a correction note.
3. Batch approve is available only for lessons you have individually checked. The API re-checks
   that the signed-in reviewer is active, is not the author or owner, and that the revision and
   5-item checklist match — it does not trust the browser.
4. Publish per subject once that subject has approved revisions; `--publish` skips any lesson
   without an independent approval. Publishing one subject never requires another.

## Step 4 — Revisions

If a teacher returns a lesson: fix the seed (never the database directly), run the audit and the
relevant seed-tests, open a small PR, stage to development, and ask the teacher to re-approve the
new revision. A changed revision drops any previous approval and must be reviewed again.

## What counts as approval

- An active teacher (author/owner) submits a revision; an **independent active reviewer or
  admin** approves that exact revision after the checklist.
- The approval is stored against the revision with the reviewer’s identity and timestamp.
- Nothing in `reports/`, `docs/` or CI substitutes for that record. Sign-off sheets are notes for
  the human process, not approval.
