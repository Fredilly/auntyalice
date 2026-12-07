# Agent operating instructions
Read README, STATUS and all linked specifications. Inspect main, current PRs, issues and deployment evidence before selecting the next unblocked task. Work autonomously in coherent PRs; avoid routine handoffs or asking the owner to run commands that tools can perform. Preserve existing architecture and working infrastructure. Record deviations and reversible assumptions. Escalate genuine access, spending, sensitive data, irreversible or product decisions only.

Loop: inspect -> plan -> implement -> test -> inspect actual 360px mobile rendering -> refine -> test wider screens -> review -> PR -> verify CI -> after authorized merge, verify production and update issues/status. Base CSS is phone-first; use min-width enhancements. Use official docs for version-sensitive choices, pin dependencies, and commit a verified lockfile. Never claim a screenshot, test or deployment without evidence. Close issues only when all acceptance criteria are satisfied.

No unauthorized merge, production deployment, DNS changes, domain purchase, paid provisioning, secret changes or destructive operations. Existing Git-connected automatic deployment on approved main changes is the intended workflow. No real pupil data, invented school claims, fabricated testimonials, unauthorized media, direct pupil messaging or behavioral tracking. Staff auth and reviewer permissions required before publication; portal deferred to M4. Clearly identify development sample content; do not expose private drafts.

Every completion report: product/issue, PR and commit, exact test results, actual live/preview URL, visual cues to look for, clicks to test, mobile then wider screenshots if available, performance/accessibility findings, deployment status, blockers, assumptions and next task. Distinguish implemented, tested, merged and live. Update STATUS.md and relevant issue with evidence, not promises.

## Canonical documentation workflow
At the start of every development session, fetch README.md, AGENTS.md, STATUS.md and relevant specifications directly from the latest GitHub main in Fredilly/auntyalice. Project attachments are fallback snapshots only; if stale, repository main wins. Record proposed changes in PRs and update canonical docs alongside implementation. Do not require the owner to download/re-upload ZIP files for routine documentation updates. If GitHub is inaccessible, state that limitation and avoid assuming snapshot freshness.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Merge protocol (mandatory)

Written after a real incident: PR #48 merged at `e02ccaf` while the branch head was
`9782639`, so the hardening fixes silently never reached main. Nothing in the merge
flow caught it — the PR said green because an *earlier* commit was green.

**Rules**

1. **Freeze at MERGE-READY.** When a branch is declared merge-ready, it stops taking
   commits. Any further work goes on a new branch. If a branch must be reopened, the
   merge-ready declaration is withdrawn in the same breath.
2. **Quote the SHA.** Every merge-ready report states the exact 40-character HEAD SHA
   it refers to. "Green" without a SHA is not a claim.
3. **Verify CI against that SHA, not the branch.** Check that the workflow runs list
   contains runs whose `head_sha` equals the quoted SHA. A green run on a parent
   commit proves nothing about the head:

   ```bash
   gh pr view <n> --json headRefOid -q .headRefOid
   gh run list --branch <branch> --json headSha,conclusion \
     -q '.[] | select(.headSha=="<sha>") | .conclusion'
   ```

   Both must appear, and be `success`.
4. **Merge that SHA.** The merge must consume the verified SHA. If the PR head has
   moved since verification, stop, re-verify, and only then merge.
5. **Never merge an active development branch.** A branch receiving commits is not a
   merge candidate. This is the rule that was broken.
6. **Verify after merge.** Confirm the merge commit's tree contains the expected
   changes (`git merge-base --is-ancestor <sha> origin/main`), then verify the
   deployment behaviour that motivated the PR.

**Post-merge check that would have caught the incident**

```bash
git fetch origin
git merge-base --is-ancestor <quoted-sha> origin/main || echo "MERGE MISSED CONTENT"
```

## UI rules

- Icons come from `app/components/icons.tsx`. No emoji arrows, no icon fonts.
- Navigation labels are sentence case and every destination must exist.
- Touch targets are at least 48px; the bottom bar reserves safe-area padding.
- Read DESIGN.md and COMPONENTS.md before changing shared UI.
- Verify layout with **viewport** screenshots at 360px, not full-page captures:
  fixed elements paint once in a stitched capture and appear mid-page, which is an
  artefact, not a defect. Scroll to top, middle and bottom before judging.

## Learner-facing quality gates (permanent)

Every change to Alice Academy content or learner screens must satisfy all of the following.
They are requirements, not aspirations, and they are checked by scripts, not by eye.

**1. Mathematics renders everywhere.** Question prompts, answer options, objectives,
worked steps, explanations, headings and results all pass through `Prose` / `MathBlock`.
A `$...$` fragment that reaches the screen as backslashes is a defect. `tests/content-rendering.test.mjs`
fails the build when content uses a TeX command the renderer cannot draw, and
`scripts/verify-lessons-mobile.mjs` fails when a rendered page contains raw TeX.

**2. Every authored lesson and question is exercised.** Collapsed content counts: reveal
controls are opened before assertions, so maths behind a reveal is still measured. A lesson
present in a seed script but absent from the gate list is a failure
(`tests/syllabus-coverage.test.mjs`), and a gate list entry with no lesson behind it is a failure.

**3. Mobile first, both widths.** 360×800 is the primary gate; desktop widths are checked
for layout breakage. Horizontal overflow, tap targets under 44px, and text smaller than
14px are defects. Screenshots are attached to every CI run as an artifact.

**4. Mathematical accuracy and scoring.** Answer keys must match the worked reasoning;
scoring has its own unit tests (`tests/cbt-score.test.mjs`) covering perfect, partial and
zero papers, and asserting that **unanswered is not wrong**. Never weaken an assertion to
reach green — fix the content or the code.

**5. Links and controls work.** Navigation, revise-this-topic links, reveal buttons, flag
and submit controls are clicked in a real browser. A page that returns 200 while its
buttons do nothing is not passing.

**6. One design system.** Shared components and shared CSS; sentence-case labels, no emoji
arrows, consistent button heights and focus states. New screens reuse existing components
rather than introducing parallel styles.

### The rule that matters

**Tests are not adjusted to fit the code.** If a test fails, the code or the content is
wrong. The only legitimate change to a test is when the test itself encoded a wrong
assumption, and that change must be stated explicitly in the commit message.

### Preview

The authenticated preview is the only place unapproved content may be seen. It never points
production at the development database. `~/ops/preview-supervisor.sh` keeps the origin, the
auth proxy and the tunnel alive and writes the current URL to `~/ops/preview-url.txt`.

## Autonomous execution mode

Operating rules for agents working this repository:

- **The queue is files, not chat.** `ROADMAP.md` is the work queue, `STATUS.md` is the
  checkpoint, GitHub (PRs, issues, checks) is the coordination channel. Never wait for a human
  to relay an instruction between agents; read the queue.
- **Finish the batch.** Do not end a turn with a stated next step when the next step is
  unblocked. Open the PR, fix the failing check, verify the release, then take the next item.
- **Blocked work is not finished work.** If a task needs a reviewer, a credential or a school
  fact, do the unblocked part and write the dependency in STATUS.md — do not bypass the
  safeguard, and do not report the blockage twice.
- **Measure with evidence.** Coverage against objective maps, tests that fail when the feature
  breaks, screenshots from the deployed origin at 320/360/390/1440. A green build is not
  evidence that a page looks right.
- **Never weaken a test to get green.** If an assertion is wrong, say why in the commit and
  correct it to the intended contract.
- **Notify the owner only** for a completed milestone (with links), a decision that needs their
  authority, or a production incident. Routine progress lives in GitHub.

## Milestone status vocabulary

`mapped` → `implemented` → `tested` → `reviewed` → `published`. A lesson is not "done" at
implemented; say which of the five states it is in, and never let "published" imply "reviewed"
unless a reviewer whose identity is not the author approved it.

## Visual review is part of a completed batch

A batch is not complete until a person can look at it. Every completed batch report must carry:

1. **Exact, clickable URLs** — production or preview, verified by fetching them first. A URL that
   returns 404 or a login wall is not a review link.
2. **What visibly changed** — the page and the thing on the page, in one or two sentences.
3. **What to look for and click** — the specific interaction, so the reviewer is not hunting.
4. **Screenshots** — 360px mobile, and a wider width where the layout differs.
5. **CI artifact link** — the screenshots the pipeline captured, not just a green tick.
6. **Content state, stated plainly** — preview, submitted, reviewed or published. Never imply a
   submitted lesson has been approved.
7. **Backend-only changes** say so explicitly rather than inventing a visual.

Autonomous execution continues without waiting for this review; it is evidence attached to the
work, not a gate on the work.

## Product acceptance is separate from CI

Green CI is necessary and insufficient. Before reporting any feature as delivered, check it in
`PRODUCT-ACCEPTANCE.md`:

- **Can a real person reach it?** A route that renders 403, or a lesson behind an identity that
  cannot be issued on this host, is not delivered.
- **Is the page empty despite content existing?** Content that exists but is withheld reads as a
  broken product, not a gated one. Say which it is.
- **Was the journey completed end to end?** Fetching a page is not the journey. Signing in,
  approving and publishing is.
- **Does the evidence match the claim?** Screenshots of the feature, not of a neighbouring page.
- **Name the limitation in the report.** "Not tested in a browser" is an acceptable sentence;
  implying otherwise is not.

Every audit row must state implementation, testing, deployment, accessibility, usability,
evidence and outstanding work — the same seven columns as the matrix.

## Documentation structure — read these, in this order

1. **`NEXT.md`** — the engineering queue. Take the highest item that is unblocked and work only that.
2. **`STATUS.md`** — what is verified true today, with the command that proves it.
3. **`ROADMAP.md`** — milestones and what "done" means. Do not invent work outside it.
4. **`PRODUCT-ACCEPTANCE.md`** — per-feature evidence before claiming a feature is delivered.

Rules: do not start a second queue item; do not append history to `ROADMAP.md` or `STATUS.md`
(replace the state, keep the evidence); if a task is not in the queue and not in the roadmap, say so
and ask rather than improvise. Never report a milestone complete on a green build alone.
