# WAEC launch readiness — Alice Academy pilot

Status as of 17 December 2026. Scope frozen: Mathematics, English Language, Biology, Physics and
Chemistry only (WAEC). No JAMB, NECO or new subjects; no new infrastructure or paid services.

## 1 · Content audit

`node scripts/audit-curriculum.mjs` reads every authored lesson from `scripts/seed-waec-*.mjs` and
checks it against the quality gate. Current result: **148 lessons, 143 mapped slugs covering 183
objectives; 0 flags on mapped lessons.**

| Subject | Objectives mapped | Lessons | Automated flags |
|---|---|---|---|
| Mathematics | 46/46 | 46 | 0 |
| English Language | 38/38 | 33 | 0 |
| Biology | 30/30 | 20 | 0 |
| Physics | 40/40 | 22 | 0 |
| Chemistry | 29/29 | 22 | 0 |

Checks per lesson: at least two objectives; teaching sections with substantial paragraphs; a worked
example or model essay; two or more common mistakes; five explained practice questions (or a model
essay plus assignment for writing lessons); no duplicate or thin options; correct answers spread
across positions (no option above 60%); supported maths commands only; at least 180 words of
teaching content.

Defects found and fixed this cycle:
- `circle-theorems` and `cumulative-frequency` had no worked example → added.
- `english-vowel-contrasts` answers were 80% at one option position → re-spread.
- Six unmapped seed lessons are listed in `reports/curriculum-audit.md` for decision: five
  superseded Maths slugs (`compound-interest`, `probability`, `angles-and-parallel-lines`,
  `approximation-and-rounding`, `triangles-and-congruence`) and the oral pilot
  (`english-vowel-contrasts`). None is referenced by the 183-objective map; they are excluded from
  the pilot publisher.

Subject-level review packs: `reports/reviews/{mathematics,english,biology,physics,chemistry}.md`.

## 2 · Staff review

PR #185 added filtering (subject, state, flag status, text search), automated exception flags per
lesson with explanations, and batch approve / batch publish through
`POST /api/staff/review/batch`. Every lesson in a batch still runs the independent-reviewer,
revision-match and five-item checklist checks; results are reported per lesson.

## 3 · Pilot release mechanics

- `scripts/publish-production-content.mjs` now derives candidates from the five WAEC maps (183
  objectives, 143 unique lessons) instead of a 14-slug list.
- `--stage` inserts each lesson into production as **submitted**; it never approves.
- `--publish` publishes only revisions that already carry a genuine independent reviewer approval
  and skips the rest.
- The Academy now knows five subjects (`app/lib/subjects.mjs`); Physics and Chemistry previously
  did not exist there and biology/physics/chemistry lessons were falling into Mathematics.
- End of practice offers **Next lesson** within the same subject
  (`app/lib/next-lesson.mjs`). Published lessons only continue to published lessons; preview demos
  to preview demos.

## 4 · Student journey verification (production, 390×844, throttled ~1.6 Mbps / 150 ms)

`node scripts/verify-launch-mobile.mjs` — **LAUNCH JOURNEY OK**.

- `/learn` lists all five subjects (Physics and Chemistry included).
- Subject page opens → lesson opens from the listing → practice hydrates → 17 MathML nodes, 3
  objectives, no horizontal overflow.
- Five questions answered; feedback ("Correct" / "Not quite" + explanation) shown after each.
- Results screen shows "3 of 5 correct"; **Next lesson: Laws of Indices** offered and loads
  `/learn/lesson/laws-of-indices`.
- No uncaught console errors.
- Evidence: `artifacts/launch-mobile/*.png`, `report.json`.

## 5 · Accessibility, performance, low bandwidth

`node scripts/verify-launch-quality.mjs` on the live lesson:

- Accessibility: `lang=en`, viewport meta, one `h1`, no heading-level skips, `main` landmark, skip
  link, 7 SVGs all with `role="img"`/`aria-hidden`, 0 unlabeled buttons or inputs, 0 touch targets
  under 44px.
- Weight: 19 requests, **200 KB** total transfer (~1.6 Mbps throttle); 157 KB JS, 18 KB CSS, 10 KB
  images, 0 KB fonts, 27 KB HTML.
- Paint: first contentful paint ≈ 3.0 s on the throttled profile.
- Offline: service worker controls the page; reloading the visited lesson with the network
  disabled renders the lesson (`Algebraic Expressions`) with styles intact.
- Notation: 17 native MathML nodes; no raw TeX.

## 6 · Owner actions before the hard launch

1. **Academic sign-off** by a named WAEC subject teacher for each subject's review pack
   (`reports/reviews/`). This is a human decision and is not automated.
2. With production database access (Neon connector), stage and publish:
   ```
   DATABASE_URL=<production> DEV_DATABASE_URL=<development read-only> \
     node scripts/publish-production-content.mjs --stage
   ```
   Then in `/staff/review` filter and batch-approve each subject (checking the five-item
   checklist), and run the same command with `--publish`.
3. Re-run `node scripts/verify-launch-mobile.mjs` and `node scripts/verify-launch-quality.mjs`
   against production after publication to confirm the 143 lessons are live.

## 7 · Outstanding blockers

- **Production content**: production still contains 1 published lesson. The other 142 mapped
  lessons exist in development and in seed scripts; they need staging to production (DB access) and
  human approval. This tooling cannot and must not approve on a reviewer's behalf.
- **Academic review**: automated checks are not academic sign-off; the five subject review packs
  require a teacher's signature and date.
- **Oral English audio**: the six Oral English lessons are text-based; teacher recordings remain an
  optional enrichment, not a launch blocker.
