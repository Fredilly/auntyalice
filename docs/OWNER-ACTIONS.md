# Owner actions — one checklist

Everything technical that the agent can do is done. The items below need a human. Each is small,
specific and does not cost money. Links are to the detailed doc for that item.

## 1. Academic approval — the launch gate

**Who:** a named WAEC teacher per subject (Mathematics, English, Biology, Physics, Chemistry), and
an independent reviewer account in the staff studio.

- [ ] Decide the two real staff accounts: **one active teacher** and **one independent reviewer**
      (production currently has 1 active admin, 1 inactive teacher, 0 reviewers; the inactive
      teacher row must not be re-activated without confirming it is a real person).
- [ ] Send reviewers `docs/REVIEWER-ONBOARDING.md`; they sign in via Cloudflare Access.
- [ ] Hand each teacher their subject pack from `reports/review-packs/` and the lab review sheet
      `docs/LAB-LESSONS-REVIEW.md` (11 interactive lessons).
- [ ] Teachers record approve / return in `/staff/review` (batch approve after individual checks).
- [ ] Pilot lead stages to production and publishes each approved subject independently.
      **Blocker until done:** production currently has **1 published lesson**; 142 mapped lessons
      await approval; the 11 lab lessons and the 7 new labs are live only after approval.

Detail: `docs/TEACHER-REVIEW-WORKFLOW.md`, `docs/PRODUCTION-STAGING.md`.

## 2. English pronunciation recordings

**Who:** one named English teacher with a phone.

- [ ] Print `reports/oral-delivery/teacher-recording-batch1.pdf` (22 files).
- [ ] Record, name files exactly, sign the consent/reviewer blocks, send the folder.
- [ ] Agent/pilot lead runs `node scripts/check-oral-delivery.mjs <folder>` + local conversion;
      named reviewer signs off; then the oral lessons go through normal approval.
- No synthetic audio; no paid service. Full instructions: `docs/ORAL-DELIVERY-WORKFLOW.md`.

## 3. School photographs & institutional information

**Who:** the school owner. All fields currently `null` in `app/lib/school.ts`.

- [ ] P0 text (fastest wins): official phone number, **admissions WhatsApp number**, office email,
      street address + landmark, office hours, fee summary (or “available on request”), term dates.
- [ ] P0 photos: school sign/entrance, classroom, laboratory, library/ICT room, students in uniform
      (with photo consent), school bus if applicable. Send originals; do not regenerate artwork.
- [ ] P1: leadership names/photos, verified WAEC results, exam centre number, subjects offered,
      admission requirements, uniform details, transport routes.
- [ ] Confirm what must remain “pending verification” (no invented figures or names).

Detail and P0/P1/P2 list: `docs/SCHOOL-CONTENT-CHECKLIST.md`.

## 4. Google Search Console verification

**Who:** the Google account that will own the property (free; no DNS change made yet).

- [ ] Open Search Console → Add property → **Domain**: `auntyalice.school`.
- [ ] Choose **DNS TXT** (Cloudflare DNS already manages the domain) and send the TXT value to the
      agent/operator to add **after you authorize it** — or add it yourself in Cloudflare → DNS →
      Records → TXT → `@` → paste value → Save.
- [ ] Verify, then **Sitemaps** → submit `https://auntyalice.school/sitemap.xml` (currently 17 URLs,
      only the 1 published lesson; it grows automatically after publication).
- [ ] Optional: use the HTML-tag alternative by giving the agent the token
      (`NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) — requires one authorised deploy.

Detail: `docs/SEARCH-CONSOLE.md`. **Do not alter DNS without owner authorization.**

## 5. Student pilot recruitment

**Who:** the school owner / supervising teacher (the agent cannot recruit).

- [ ] Confirm 10–15 SS2/SS3 students and get parental/guardian consent.
- [ ] Confirm the supervising teacher and a start date (3 weeks suggested).
- [ ] Assign anonymous codes P01–P15 (use `reports/pilot/07-code-roster.pdf`); keep the link to
      names at the school only.
- [ ] Print the kit from `reports/pilot/` (baseline test, post test, answer key, exit tickets, bug
      reports, teacher guide).
- [ ] Tell the agent once the start date is set so pilot observations can be logged (no pupil
      names or personal data).

Detail: `docs/STUDENT-PILOT.md`. Kit built by `node scripts/build-pilot-kit.mjs` from the approved
lesson `functions-and-relations` (the only production-published lesson today).

## Not needed from you

- Infrastructure, spending, DNS changes, account creation for students, or credential sharing in
  chat. Students start learning without registration: https://auntyalice.school/learn
