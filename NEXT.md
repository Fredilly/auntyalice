# Next — engineering queue

Every item is classified by **what is actually blocking it**:

- **DEFECT** — our software is wrong. I fix it; nobody else can.
- **OWNER** — a decision or action only Fred can take.
- **EXTERNAL** — a third party or a fact we do not have.
- **CREDENTIAL** — needs a secret. Never asked for over chat.

Database verification is not an owner blocker: ChatGPT holds an authorised Neon connector and can
read production on request. I do not ask for connection strings.

Work the highest unblocked item. Do not ask the owner to repeat an action until the defect
underneath it has been shown fixed.

---

## A · Engineering defects

### A1 · Diagnostic links to an empty page — **fixed this cycle, PR pending**
`/learn/diagnostic` says *"No published questions yet — the diagnostic needs at least one lesson."*
The subject page offered it as a usable fallback. The card now only links when lessons exist, and
otherwise says it arrives with publication.
**Evidence:** `/learn/diagnostic` page text; subject page branch on `lessons.length`.

### A2 · Practice bank is 30 questions
Only designated demos are public, so papers cap at 15 questions per subject. Not a bug; it is the
consequence of nothing being published.
**Action:** grows automatically as A3 finishes.

### A3 · Import — **closed, done**
Production holds **80 non-fixture lessons and 80 submitted review events**, imported
`2026-12-06T23:41:59Z` (verified in Neon, branch `br-cool-dew-bej2nnqi`). Development holds 84.
**Do not re-run the import.**

### A4 · Two excluded educational lessons — **resolved this cycle**
- `photosynthesis` — **written** (v3, 7 blocks, 5 explained questions, two figures: leaf gas exchange
  and the light-intensity plateau). It was an empty row; it is now a lesson awaiting review, and the
  Biology objective *Nutrition in plants and animals* has something real behind it.
- `solving-quadratic-equations` — **withheld deliberately**. The importer now carries a `WITHHELD`
  set so its absence is a recorded decision (superseded by `quadratic-equations`), not an omission.

## B · Owner decisions

### B1 · Approve one lesson — **blocked on evidence, not on will**
You attempted this and received *"Staff session required."* I have since replaced cookie-only
resolution in every staff mutation (`#159`) and the deployment after it (`#160` copy) is live.
**What is genuinely unproven:** that a real Access JWT now passes the mutation path. Automated
tests cover JWT-only resolution, role refusal and CSRF, but they cannot mint a signed Access token,
so the browser step is the only real proof.
**Next action:** approve once more. If it fails, the response body now distinguishes the cases —
paste the message and I will know which branch fired.

### B2 · Second human for review
Separation is enforced in code and proven on development; production has one person holding both
roles. Needed before any teacher is onboarded.

### B3 · Oral English recordings
22 scripted items in `docs/ORAL-RECORDING-PACK.md`. Six objectives stay missing until they exist.

### B4 · M4 gate questions — ledger, payments, data ownership
Required before portal, shop orders or payments are started.

## C · External dependencies

### C1 · Enquiry delivery destination
`NEXT_PUBLIC_ADMISSIONS_WHATSAPP` is referenced by the admissions page and the form renders with a
copy-message fallback. Whether a message reaches the school has never been confirmed.
**Next action:** inspect the configured value and any school documentation before asking for a
number; report what is set and what is missing.

### C2 · School facts
Verified staff names, fees policy, consented photographs, club list. Blocks nothing in the code.

### C3 · Past-paper redistribution rights
Only if text is hosted rather than linked.

---

## Done

- **N3** — subject pages offer what exists; the diagnostic is no longer promised before it works.
- **N7** — PRs #156, #149, #117 closed as superseded.
- Staff auth unified for pages **and** mutations, with a CSRF guard (`#158`, `#159`).
- Import verified complete; production request removed from the blocker list.
