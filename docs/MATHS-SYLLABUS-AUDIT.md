# Mathematics audit against the WAEC syllabus

## The number that was wrong

`scripts/syllabus-coverage.mjs` reported **27/27** because it counted a topic list we wrote
ourselves. Checked against the published WAEC Core Mathematics syllabus structure (sections
A–I), the truthful position is:

```
22 of 46 items fully covered · 5 partial · 19 missing
```

The old metric was not a lie, it was a category error: it measured our list against itself.

## Covered (22)

Number bases; indices and standard form; sequences and series; sets and Venn diagrams; ratio and
proportion; percentages; simple interest; variation; formulating and evaluating expressions;
change of subject; simultaneous equations; quadratic equations; algebraic fractions; mensuration
(area); angles and polygons; circle theorems; SOHCAHTOA; sine and cosine rules; bearings; mean,
median and mode; cumulative frequency; pie and bar charts.

## Partial (5) — teach the idea, not the examinable skill

- Fractions, decimals and approximations → only rounding is taught
- Expansion/factorisation → no binary operations
- Volumes and surface areas → area only
- Triangles → congruence, no similarity
- Probability → single events, no combined or without-replacement

## Missing (19) — ordered by damage to a candidate

1. **Logarithms** — assumed by indices questions and by the whole of Paper 2 algebra
2. **Surds and rationalisation** — appears in nearly every Number question
3. **Coordinate geometry** — gradient, midpoint, distance, straight lines
4. **Linear inequalities** — including graphical regions and linear programming
5. **Compound interest, depreciation, hire purchase** — the financial arithmetic cluster
6. **Measures of dispersion** — range, quartiles, variance, standard deviation
7. **Vectors in a plane**
8. **Transformations** — reflection, rotation, translation, enlargement
9. **Modular arithmetic**
10. **Matrices and determinants (2×2)**
11. **Functions and relations**
12. **Angles of elevation and depression**
13. **Trigonometric ratios 0°–360° and graphs**
14. **Geometric constructions and loci**
15. **Frequency distribution, histograms, polygons**
16. **Differentiation**
17. **Integration**
18. **Logical reasoning**
19. **Integers and rational numbers** (notation N, Z, Q — likely folded into another lesson)

Items 16–17 are the tail of the syllabus and depend on algebra fluency; they come last.

## Batch plan

- **Batch A (foundation):** logarithms, surds, coordinate geometry
- **Batch B (algebra breadth):** linear inequalities, functions and relations
- **Batch C (statistics + finance):** measures of dispersion, compound interest
- **Batch D (geometry + vectors):** similarity, vectors, transformations
- **Batch E (calculus tail):** differentiation, integration

Each lesson: explanation, worked examples, a figure where it earns its place, original questions
with explanations. Everything enters as a draft and stops at SUBMITTED for review.

## Evidence

- `scripts/waec-maths-syllabus.mjs` — the section-by-section checklist with `slug` or null
- `scripts/waec-maths-audit.mjs` — prints coverage, partials and missing items

The checklist is a reviewer's starting point, not academic approval. Nobody has signed it.
