# Next — engineering queue

Strictly ordered. Work the **highest item that is unblocked**; do not start a second. Each item
names its owner, its acceptance evidence and what it depends on.

Legend: `me` · `owner` · `blocked`

---

## N1 · Approve and publish one lesson — `owner` → `me`
**Why:** every content milestone is blocked behind one proven publication.
**Do:** owner approves one Mathematics revision in `/staff/review`. I then publish it and verify.
**Acceptance evidence**
- `curl -s https://auntyalice.school/learn/lesson/<slug> | grep -c "awaiting academic review"` → `0`
- The lesson appears in `/learn/waec/mathematics`, in `/learn/search?q=…`, and in a generated practice paper.
- `academy.review_events` shows `approved` and `published` from two different identities.
**Blocked by:** owner (one click). Nothing else.

## N2 · Import curriculum into production — `me`
**Why:** production holds zero lessons; 84 exist only in development.
**Acceptance evidence**
- Production counts: 46 Mathematics revisions, 32 English revisions, all `submitted`, deduplicated by `slug|version`.
- `select count(*) from academy.revisions` before/after matches development for those slugs.
- No lesson is published by the import.
**Blocked by:** N1 (import must follow a proven publication path, not precede it).

## N3 · Empty-Academy message — `me`
**Why:** `/learn` currently lists subjects with nothing in them; a student reads that as broken.
**Acceptance evidence**
- `/learn` and each subject page state what *is* available (demos, CBT, past papers) and that more awaits review.
- No page shows an empty list without explanation; verified at 360px.

## N4 · Verify admissions enquiry delivery — `me`
**Acceptance evidence:** one enquiry submitted on production; receipt confirmed at the school's
address, or the form is hidden until it can be.
**Blocked by:** owner supplying the destination address if none is configured.

## N5 · Prove permission revocation — `owner` + `me`
**Why:** staff onboarding is unsafe until revoking access is demonstrated.
**Do:** owner runs `UPDATE academy.staff SET active = false WHERE auth_subject = '<subject>';`
**Acceptance evidence:** `/api/staff/me` → 401 and `/staff/review` → refused while inactive; 200 again after reactivation.

## N6 · Oral English audio — `blocked`
**Blocked by:** teacher recordings of the 22 scripted items (`docs/ORAL-RECORDING-PACK.md`).
**Acceptance evidence:** recordings replace the synthesised demos; manifest review line signed; 6 objectives move from missing to covered.

## N7 · Close stale work — `me`
**Do:** close PRs #95 (studio, parked), #84, #82, #55, #149 (superseded), #117 (superseded by the
syllabus maps); reconcile issues #14–#16 to "not started, gated" so the tracker stops implying
active work.

---

## Not in this queue, and why

- **New lessons.** 84 written, 0 reviewed.
- **Teacher Studio UI.** Invisible to parents; nothing blocked by its absence.
- **Portal, shop orders, payments, Ledger.** Gated on M4 questions in `ROADMAP.md`.
- **Infrastructure.** Working; it has already consumed too many cycles.
