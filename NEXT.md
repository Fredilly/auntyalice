# Next — engineering queue

Every item is classified by **what is actually blocking it**:

- **DEFECT** — our software is wrong. I fix it; nobody else can.
- **OWNER** — a decision or action only Fred can take.
- **EXTERNAL** — a third party or a fact we do not have.
- **CREDENTIAL** — needs a secret. Never asked for over chat.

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

### A3 · Import 84 lessons into production — **needs verification, not credentials**
`STATUS.md` on `main` records **production has 0 published lessons and dev holds 84**. There is no
record anywhere in the repository of "80 lessons imported on 7 Dec". If that import happened, it
happened outside the repository and left no evidence I can read.
**Next action:** I check what production actually contains before any import runs — a *dry* read of
`academy.revisions` through the publishing script's `--dry` mode, which writes nothing. If the
counts are already there, the item closes as done and no import is run.
**Do not:** ask for a connection string in chat. If a production connection is required, the script
runs from a machine that already has it.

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

## Done this cycle

- **N3** — subject pages offer what exists, and no longer promise a diagnostic that has nothing in it.
- **N7** — PRs #156, #149, #117 closed as superseded.
- Staff auth unified for pages **and** mutations, with a CSRF guard (`#158`, `#159`).
