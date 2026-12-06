# Product acceptance matrix

Audited against deployed behaviour on 6 December 2026, by fetching every public route and by
reading the code paths behind them. **Where a row says "not tested in a browser", it means that**
— this host has no browser, and a claim of a real journey would be invention.

Legend: ✅ works · ⚠️ works with friction · ❌ broken · — not applicable

## Student journey

| Step | Route | Impl | Test | Deployed | Accessible | Usable | Evidence | Outstanding |
|---|---|---|---|---|---|---|---|---|
| Find the Academy | `/learn` | ✅ | ✅ | ✅ | ✅ | ⚠️ | 200, 29 KB, search + cards | Five examination cards lead to subject pages with no approved lessons |
| Browse a subject | `/learn/waec/english` | ✅ | ✅ | ✅ | ✅ | ⚠️ | 200, 19 KB | Says "not yet published" — honest, but the page looks empty |
| Open a lesson | `/learn/lesson/<slug>` | ✅ | ✅ | ⚠️ | ✅ | ❌ | 200 only for 5 designated demos; 404 for everything else | **The learning journey is effectively empty for a real student** |
| Practise questions | in-lesson | ✅ | ✅ | ⚠️ | ✅ | ⚠️ | practice block works on demos | Bank restricted to 30 questions |
| Sit an exam | `/learn/exam` | ✅ | ✅ | ✅ | ✅ | ⚠️ | 200, 24 KB | Paper length depends on the 30-question bank |
| Mock exam | `/learn/mock` | ✅ | ✅ | ✅ | ✅ | ⚠️ | 200, 26 KB | Same bank limitation |
| Resume after reload | `/learn/exam` | ✅ | ✅ | ✅ | ✅ | ✅ | CBT gate 13/13 | — |

**Verdict:** CI is green and a student still cannot study. The cause is deliberate — nothing is
approved — but the product reads as broken, not as gated.

## Parent journey

| Step | Route | Impl | Test | Deployed | Accessible | Usable | Evidence | Outstanding |
|---|---|---|---|---|---|---|---|---|
| Home | `/` | ✅ | ✅ | ✅ | ✅ | ✅ | 200, 26 KB, artwork, stick-figure doors | — |
| Primary / Secondary | `/primary`, `/secondary` | ✅ | ✅ | ✅ | ✅ | ✅ | 200, 32 KB each | Sections rely on "awaiting verification" copy |
| Admissions + enquiry | `/admissions` | ✅ | ✅ | ✅ | ✅ | ✅ | 200, 26 KB, enquiry form, privacy note | Enquiry delivery to the school is **unverified** |
| School life | `/school-life` | ✅ | ✅ | ✅ | ✅ | ✅ | 200, 24 KB | No photographs of the school yet |

**Verdict:** the parent journey is presentable. The enquiry form is the weak point: it renders,
it validates, and nobody has confirmed a message reaches the office.

## Teacher and reviewer journey

| Step | Route | Impl | Test | Deployed | Accessible | Usable | Evidence | Outstanding |
|---|---|---|---|---|---|---|---|---|
| Sign in | `/staff/login` | ✅ | ✅ | ⚠️ | ❌ | ❌ | 200 renders, but Cloudflare Access cannot issue an identity on a `workers.dev` host | **P0** |
| Review queue | `/staff/review` | ✅ | ✅ | ❌ | ❌ | ❌ | **403** in production | **P0 — owner cannot review** |
| Approve a lesson | `/staff/review` | ✅ | ✅ | — | ❌ | ❌ | blocked by 403 | **P0** |
| Publish | `publish-production-content.mjs` | ✅ | ✅ | — | — | — | refuses without a reviewer approval | No reviewer identity exists in production |

**Verdict:** there is no working path for the owner to approve anything. Every other outcome
here follows from that: 0 reviewed, 0 published, an Academy that renders empty.

## Administrator

| Item | State |
|---|---|
| Staff roster | Schema exists; production has no reviewer row |
| Publishing script | Works, refuses correctly without approval |
| Access control | Media route allowlisted; lessons gated by `isPublicDemo` + identity |
| Audio assets | Serve from `/media/oral/`, correct content types, labelled technical demonstrations |

## Ranked remediation queue

1. **P0 — owner review access.** `/staff/review` returns 403 in production. Either move staff
   routes behind a real identity provider on a custom domain, or serve the review queue through
   the authenticated preview tunnel. Attempted this cycle: the tunnel proxy returned 502 and the
   service did not respawn it. **Not fixed.**
2. **P0 — one approved lesson published end to end.** Everything else is blocked behind it.
3. **P1 — the empty-Academy message.** A student who opens the Academy should see what *is*
   available (five demos, practice, exams) rather than a list of subjects with nothing in them.
4. **P1 — enquiry delivery verification.** Send one enquiry, confirm receipt.
5. **P2 — practice bank.** 30 questions is a thin exam.

## What green CI does not prove

Every gate passes: 143 unit tests, mobile gates on Chromium and WebKit, preview-lesson rendering
at three widths, route sweeps. None of them would have caught "the owner cannot review a lesson",
because no test logs in as the owner. That is the gap this document exists to name.
