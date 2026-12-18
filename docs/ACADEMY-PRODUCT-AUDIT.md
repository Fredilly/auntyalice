# Alice Academy product audit — December 2026

Scope: mobile student experience, WAEC-style CBT, revision and local progress, offline and
low-bandwidth behaviour, SEO/indexing/WhatsApp sharing, and the school website pages. No new
services, no accounts, no AI tutoring, no syllabus expansion.

## 1 · Mobile student experience

Evidence: `scripts/verify-daily-mobile.mjs` (390×844, throttled 1.6 Mbps / 150 ms, production)
reports **DAILY MOBILE OK — 18/18 checks**; `scripts/capture-production.mjs` reports
**VISUAL ACCEPTANCE PASSED** for `/`, `/primary`, `/secondary`, `/admissions`, `/school-life`,
`/learn`, `/learn/mock` at 320, 360, 390 and 1440 px (no horizontal overflow); the lesson
journey (`verify-launch-mobile.mjs`) is **LAUNCH JOURNEY OK**.

Refinements shipped:

- **Daily habit (new).** Local progress now records per-day activity and derives a 10-question
  daily goal and consecutive-day streak. The dashboard adds a *Today's practice* card with a
  progress bar and a *Start daily mix* button. All derived from the device clock and local
  storage — no account.
- **Daily mix (fixed).** The revision "All topics" drill previously served every published
  question in one sitting (hundreds on a full catalogue). It is now a 10-question,
  topic-balanced set (`buildPracticePaper(all, 10)`), labelled *Daily mix*.
- **CBT sample labels (fixed).** Development-sample papers now carry a clear badge on the start
  screen, during the timed paper, and on the result — not only in a notice above the component.
- **CBT history (new).** Last and best sitting are stored locally (`alice.attempts.v1`, max 20)
  and shown on the start screen ("Your last sitting: 3/15 (20%) · best …").
- **Approved progress (fixed).** Submitting an approved CBT now merges each answered question
  into lesson progress; preview papers never do.
- **Next-lesson** continues within the same subject (published→published, preview→preview) and
  the results screen offers both *Timed mock* and *Subject overview*.
- **Revision feedback** shows the explanation before the student moves on, and records results
  only for approved questions.

Remaining limitation: production has **one published lesson (5 questions)**. Daily mix therefore
shows "5 of 10 questions", the revision page offers one topic, and Physics/Chemistry show
"Lessons coming soon". This is the publication backlog, not a code gap; the interface is already
built for the full catalogue.

## 2 · WAEC-style CBT simulator

Existing capabilities verified on mobile: timed paper with a live countdown and auto-submit,
question map with answered/flagged state, flag-for-later, previous/next, resume-after-close
(timer keeps running), submission summary (correct / wrong / unattempted), topic breakdown with
"Where to revise next", and every answer explained with a link to the lesson.

Source of questions: approved published questions first (`listPublishedQuestions`); if fewer than
the requested paper size exist, the paper is built from the designated public development samples
and is clearly labelled at every stage. Approved and unreviewed questions are never blended into
one paper. An approved paper is available at `/learn/exam?subject=mathematics&n=5&minutes=10`
when a subject has at least 5 published questions; otherwise `/learn/exam?subject=mathematics`
serves the labelled development sample.

## 3 · Revision mode and local progress

- Revision: per-topic drills plus Daily mix (cap 10); immediate explanation after each answer;
  completion screen with re-drill and timed-mock links; labelled link to mathematics development
  samples.
- Progress: answers keyed by question id (re-answering replaces, never inflates); per-day
  activity (`days[YYYY-MM-DD] = { answered, correct }`); `dailySummary` reports today's count,
  goal (10), percent and streak (active days ending today, or yesterday if today is not started).
- Storage keys: `alice.progress.v1`, `alice.attempts.v1`; nothing leaves the device; clearing
  browser storage resets everything; no registration.

## 4 · Offline and low-bandwidth audit

`scripts/verify-launch-quality.mjs` against production at 390×844, 1.6 Mbps / 150 ms:

- 19 requests, **200 KB** transfer total: 157 KB JS, 18 KB CSS, 10 KB images, 0 KB fonts.
- First contentful paint ≈ **1.9 s** on the throttled profile.
- Service worker controls the page; reloading the visited lesson with the network disabled
  renders the lesson **with styles intact** (offline fallback is not unstyled).
- Saved lessons ("Save for offline" on the dashboard) remain available offline; revision and CBT
  keep their state in localStorage, so a dropped connection does not lose a sitting.

No regressions found. Levers if more speed is needed later: reduce the shared client JS chunk and
lazy-load interactive explorers; avoid adding web fonts.

## 5 · SEO, sitemap, indexing and WhatsApp sharing

Found and fixed (PR #192):

- `/sitemap.xml` returned 404 → now generated with **17 URLs**: 16 static (school pages, Academy
  entry points, five WAEC subject pages) plus every published lesson. Draft previews are omitted.
- No origin `robots.txt` (zone served only Cloudflare's default) → `app/robots.ts` allows `/`,
  disallows `/staff`, `/api/`, `/learn/preview`, `/offline`, and advertises
  `https://auntyalice.school/sitemap.xml`.
- `metadataBase` and `og:image` defaulted to `auntyalice.fredilly.workers.dev` → now
  `https://auntyalice.school`.
- Lesson pages all shared the home title and had no canonical/description → per-lesson
  `generateMetadata`: title `"<Lesson> — WAEC lesson | Aunty Alice"`, description from the lesson
  content, canonical, Open Graph `article`, Twitter summary-large-image, 1200×630 JPEG
  (`/media/branding/og-default.jpg`, served 200 image/jpeg, ~154 KB).
- Preview demo lessons are `noindex, follow`; published lessons are indexable.
- Subject pages have per-exam/subject title, description and canonical.

Verified live after deploy:
`/learn/lesson/algebraic-expressions` → title "Algebraic Expressions — WAEC lesson", canonical
`https://auntyalice.school/learn/lesson/algebraic-expressions`, `og:image`
`https://auntyalice.school/media/branding/og-default.jpg`, `robots noindex, follow` (preview);
`/learn/lesson/functions-and-relations` (published) has no noindex; `/learn/waec/physics` title
"Physics — WAEC lessons and practice" with canonical; home `og:image` on the school domain.

Owner next step: submit the sitemap in Google Search Console / Bing Webmaster Tools (no
verification token exists on the site yet).

## 6 · School website evaluation

Captured at 320/360/390/1440 (`artifacts/site-audit/`), all pass overflow checks.

- **Homepage (`/`)** — strong, consistent brand: full-bleed campus hero, clear headline, two CTAs
  (admissions / Academy), and a three-door intent router (parents, students, school). Header
  keeps *Schools* and *Academy* visible with an *Apply* button. No visual defects found.
- **Primary (`/primary`) and Secondary (`/secondary`)** — distinct colour accents
  (orange vs blue), custom illustrations, a real campus photograph, an honest "Official class
  details, fees and term dates are being confirmed" panel, "questions to bring to your enquiry",
  and cross-links to admissions/Academy. Layout is clean at 390 px and 1440 px; the illustration
  panel at 1440 px has generous empty space (minor aesthetic note, not a defect).
- **Admissions (`/admissions`)** — three-step enquiry, FAQ that explicitly states fees are not
  confirmed, and honest expectations. Works without claiming unverified facts.
- **Missing product content (owner-supplied, not fabricated):** confirmed fees, term dates and
  class list; named staff/leadership; verified results; news/calendar. Until these exist the
  pages correctly frame them as questions to ask, which is safer than invented facts.

## 7 · Tests and evidence

- `tests/daily-progress.test.mjs` — daily aggregation, goal met/cap, streak with inactive today
  and broken streaks, empty state, attempt cap/clamp/best, CBT wiring (3 sample badges, preview
  never records approved progress), revision cap and dashboard wiring.
- `tests/seo.test.mjs` — canonical origin, sitemap paths and published lessons (no previews),
  robots rules and sitemap, per-page metadata/canonical/noindex rules.
- Screenshots: `artifacts/daily-mobile/*.png` (dashboard daily card, daily mix, revision
  complete, progress, sample CBT start/live/result, history), `artifacts/site-audit/*.png`
  (7 pages × 4 widths), `artifacts/launch-mobile/*.png` (lesson journey).
