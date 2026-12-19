# Physics & Chemistry visual backlog (prioritised)

Basis: `reports/visual-audit.json`, `reports/academic-audit.json` and the WAEC syllabus maps.
Ranking weighs **syllabus relevance, reuse across lessons, and whether interaction adds
understanding** — not raw gap counts. Do **not** build a large batch before pilot results; this
is an ordered backlog, not a work order for all items.

Coverage now: 11 interactive labs wired (4 from the first batch + 7 added this sprint:
motion graphs, waves, light rays, circuits, atomic structure, bonding, equation balancing).
Remaining visual-topic flags: Physics 10, Chemistry 6.

## Tier 1 — build first (one reusable component serves 2+ lessons or a core exam topic)

| Rank | Component | Lessons served | Reuse / rationale |
|---|---|---|---|
| 1 | **Gas-law explorer** (P–V isotherm + P–T / V–T straight line, one particle box) | `physics-gas-laws`, `chemistry-gas-laws` | One widget closes two cross-subject lessons; kinetic-theory link; numeric readouts easy to verify |
| 2 | **Electrolysis cell** (anode/cathode, ion migration, electrode products toggle) | `chemistry-electrolysis`, reuses inert/soluble electrode ideas in `chemistry-redox` | Core WAEC topic; half-equations already in text; ion-flow diagram is the missing mental model |
| 3 | **Periodic trend explorer** (radius / ionisation-energy trend across period 3 and down Group 1/7, linked to electronic configuration) | `chemistry-periodic`; builds on `chemistry-atomic` atom builder | Reuses electron-shell data; explains trends rather than showing a poster; one component for several exam questions |
| 4 | **Magnetism / motor-effect lab** (field around wire, F = BIL direction, Fleming’s left hand) | `physics-magnetism`, reuses fields in `physics-atomic` and induction in `physics-transformers` | Electricity & magnetism is a high-tariff area; field/force widget is reusable across three lessons |
| 5 | **Solutions & titration explorer** (dilution C₁V₁ = C₂V₂, titration curve, indicator range) | `chemistry-solutions`, complements existing `chemistry-acids` pH lab | Pairs with the pH lab already built; simple plotted curve is low cost and gives quantitative practice |

## Tier 2 — next, after pilot feedback

| Rank | Component | Lessons served | Reuse / rationale |
|---|---|---|---|
| 6 | **Free-body / vector resolution** (resolve a force at an angle, equilibrium on an incline) | `physics-forces`, `physics-equilibrium` | Shared mechanics widget; complements the moments lever already built |
| 7 | **Half-life decay explorer** (decay curve, fraction remaining, random decay animation optional/off) | `physics-atomic`, `physics-radioactivity` | Same curve reused; supports calculation questions (2ⁿ half-lives) |
| 8 | **Le Chatelier shift simulator** (concentration/pressure/temperature change → direction) | `chemistry-equilibrium` | Interactive reasoning test; text already explains the principle |
| 9 | **Oscillation / circular-motion phase widget** (ω, period, centripetal force) | `physics-shm`, `physics-circular-motion` | One oscillation model serves both; math identical (ω = 2πf) |
| 10 | **Heat-transfer particle model** (conduction, convection, radiation toggle) | `physics-heat-transfer` | Particle view needed for the three mechanisms |

## Tier 3 — defer until after the pilot

- `physics-electrostatics` (charge/field line sketch), `chemistry-functional` (esterification diagram), `physics-radioactivity` nuclear equation builder (if half-life explorer alone is insufficient).
- Remaining Maths/Biology visual gaps (`sine-and-cosine-rules`, `pie-charts`, `biology-animal-nutrition`, `biology-respiration`, `biology-coordination`) — not this backlog; handle in a later cross-subject pass.

## Build rules for every backlog item

1. Verify every formula and default example numerically before wiring; add a reviewer note like `docs/LAB-LESSONS-REVIEW.md`.
2. Lazy-load the component (React.lazy + Suspense), import its CSS from the component only; keep the lesson route inside the 200 KiB cold-cache initial transfer budget.
3. Text readout + `aria-live` + `role="img"` description; keyboard/touch controls; no animation; no colour-only meaning.
4. Wire to one exact section heading in the seed lesson; never replace the prose or mark a lesson approved from code.
