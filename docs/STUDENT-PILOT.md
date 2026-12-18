# Supervised student pilot — plan, assessment and feedback

Purpose: test whether Alice Academy is a product students want to use every day, with a small
supervised group, before a wide launch. No accounts, no fees, no new infrastructure.

## 1 · Cohort and setup

- **Size:** 10–15 students (SS2 or SS3), mixed confidence; run in two groups of 5–8 if devices are
  shared.
- **Where:** school computer room or supervised classroom; one teacher/supervisor present at all
  times. School-filtered internet. One shared device for every two students if needed.
- **Devices:** phones or tablets with Chrome/Safari; works offline after "Save for offline".
- **Student codes:** assign each student a code (P01, P02 …). No names on forms, no emails.
  Progress is local to the device (`alice.progress.v1`) — clearing browser storage resets it.
- **Content status rule:** approved/published lessons are used normally. While review is pending,
  the supervisor may allow the labelled **Development sample** papers and lessons for testing
  only; students are told these are drafts and results do not count as official grades.

## 2 · Three-week schedule

| Day | 20–30 min session | What the supervisor records |
|---|---|---|
| 1 | **Baseline assessment:** each student takes the diagnostic (`/learn/diagnostic`) on their own or a fresh device; note score per topic. If the diagnostic is short, add a 10-question written baseline from the current published lesson plus one approved subject). | Student code, date, topics missed, minutes taken |
| 2–3 | **Learn a lesson:** subject → topic → read worked example → answer all 5 practice questions → note feedback; finish with "Next lesson". | Lesson completed, score, any dead end |
| 4–14 | **Daily 15 minutes:** dashboard → "Start daily mix" (10 questions) → revision on weak topics → one lesson. Save for offline once and test one offline reload. | Daily return (yes/no), daily total shown, issues |
| 8 | **Mid-point chat (10 min):** what is easy, what is confusing, would you use it tomorrow? | Three quotes verbatim |
| 15–17 | **End-of-pilot assessment:** repeat the diagnostic; compare with baseline topic by topic. | Code, baseline vs end, change |
| 18 | **30 min feedback circle** and feature ranking (see §4). | Completed feedback sheets |

## 3 · Learning assessment (simple)

- **Pre:** diagnostic topic results (correct/total by lesson) + time on task.
- **Post:** same diagnostic after three weeks. Measure percentage-point change per student and
  the share of students who improved; report topic-level change, not only a total.
- **Engagement counts from the device:** questions answered, lessons started, day streak
  (dashboard), daily mix completions.
- **Minimum success bar:** ≥80% of students complete at least one full lesson and one daily mix;
  ≥60% return on three or more separate days; ≥60% improve their diagnostic percentage; no
  critical defect blocks a lesson (maths rendering, answers saved, offline reload).

## 4 · Feedback process

**Daily exit ticket (60 seconds, paper slip or the supervisor's form):**
1. What did you learn today?
2. Was anything confusing or broken?
3. Would you use this again tomorrow? (yes / maybe / no — why)

**Mid-point quotes (teacher records 3, anonymous).**

**Final feedback sheet (rank 1–5, then two prompts):**
- Lessons are easy to follow ___ ; explanations help me learn ___ ; I trust the answers ___.
- Daily mix is useful ___ ; the site is fast enough on this connection ___.
- What should we add first? (free text) · What should we remove or fix? (free text)

**Bug log template (supervisor):** date · student code · page URL · what happened · expected ·
screenshot if possible. Send to the owner daily; no passwords or student names in logs.

## 5 · Safeguarding and data

- No registration, no names, no personal devices required; teacher supervision throughout.
- Progress and CBT attempts stay in the browser; there is no server account. A shared device
  carries no identity — tell students to clear storage at the end of the session if they wish.
- The supervisor keeps the paper sheets locked away until the report is written; quotes are used
  without names. Recording of any audio requires teacher/parent consent and follows
  `docs/ORAL-RECORDING-PACK.md`.
- Only the subject teacher/supervisor talks to parents about results; no automated messages.

## 6 · Output of the pilot

A one-page report: cohort size, baseline vs end scores, engagement counts, top three blockers,
top three feature requests, and a go/no-go recommendation for a wider rollout. Feedback items
that are bugs go straight into the issue tracker/PR queue; feature ideas wait until after the
publication backlog (teacher provisioning, staging and academic approval) is cleared.
