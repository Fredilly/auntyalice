# Curriculum audit (Academy V2 opening)

## What the tracker actually measures

`scripts/syllabus-coverage.mjs` maps **WAEC Mathematics only** — 27 items, all covered:

```
Number 7/7 · Algebra 7/7 · Geometry 6/6 · Trigonometry 2/2
Statistics 3/3 · Probability 1/1 · Sets 1/1   → 27/27
```

The file contains **no English or Biology entries**, so "coverage" currently says nothing
about those subjects. Any claim that English is "started" is a lesson count, not coverage.

## Honest position by subject

- **Mathematics — complete against the mapped syllabus.** Coverage is real; the risk is
  staleness, not gaps. Re-verify the 27 mappings when the syllabus year changes.
- **English — uncovered by the tracker.** Lessons exist but no objective list does, so nobody
  can say what is missing. This is the highest-value gap: build the objective map first.
- **Biology — one lesson.** Not a curriculum; a sample.

## Decision

Do not add lessons until the objective map exists for the subject. Writing lessons against an
unmapped syllabus produces content nobody can check for completeness, which is how a
"36 lessons" number ends up meaning less than "27 of 27".

## Batch order

1. **English objective map** — WAEC/NECO English Language: comprehension, summary, lexis and
   structure, oral forms, continuous writing. Map existing lessons to it, expose the gaps.
2. **English batch 1** — the two or three largest gaps, each with a worked example and original
   questions with explanations.
3. **Biology objective map** — cell biology, genetics, ecology, physiology, reproduction.
4. **Biology batch 1** — cell biology depth first, since `biology-cell-structure` already
   carries the interactive diagram and sets the standard.

Every lesson enters as a draft and stops at SUBMITTED. Nothing publishes without an active
reviewer who is neither author nor owner.
