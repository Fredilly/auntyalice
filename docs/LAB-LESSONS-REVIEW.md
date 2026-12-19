# Lab lessons — academic review pack (11 interactive lessons)

Status: **prepared for named teacher review. No approval is implied or recorded here.** These lessons
remain `submitted` in development and absent from production until an independent teacher and
reviewer sign off in the staff studio. Nothing in this document marks a lesson approved.

Every interactive component is additive: the lesson prose, worked examples and practice questions
stand on their own without JavaScript, and every readout is a plain sentence.

## How to review (per lesson)

1. Read the lesson on a phone/desktop (staff preview) or in the subject review pack PDF.
2. Check the four lists below: equations, worked-example arithmetic, all 5 question keys, syllabus mapping.
3. Confirm the accessible alternative: sliders/buttons labelled, SVG has `role="img"` + description,
   values announced via `aria-live="polite"`, no animation and no colour-only information.
4. Record a named decision in the staff review queue: approve, or return with a correction note.
   Batch approval is allowed only after this per-lesson check; publication still needs an approved
   revision by a reviewer who is neither author nor owner.

## Summary table

| # | Lesson slug | Subject | Interactive lab | Syllabus item(s) |
|---|---|---|---|---|
| 1 | `biology-genetics` | Biology | Punnett square (`punnett-explorer`) | Heredity: monohybrid and test crosses, sex determination |
| 2 | `physics-moments` | Physics | Lever / moments balance (`lever-explorer`) | Moments and conditions for equilibrium |
| 3 | `chemistry-acids` | Chemistry | pH scale and [H⁺] (`ph-explorer`) | Acids and bases: properties, pH, indicators; buffers |
| 4 | `trigonometry-0-to-360` | Mathematics | Unit circle (`unit-circle-explorer`) | Trigonometric ratios 0°–360°, graphs of sine and cosine |
| 5 | `physics-motion` | Physics | Velocity–time graph (`motion-graph-explorer`) | Uniformly accelerated motion; v–t graphs |
| 6 | `physics-waves` | Physics | Wave speed v = fλ (`wave-explorer`) | Wave parameters: wavelength, frequency, speed |
| 7 | `physics-light` | Physics | Reflection & Snell refraction (`light-ray-explorer`) | Light: reflection, refraction, lenses and mirrors |
| 8 | `physics-current` | Physics | Series & parallel resistors (`circuit-explorer`) | Resistors in series and parallel; Ohm’s law; power |
| 9 | `chemistry-atomic` | Chemistry | Atom builder (`atom-explorer`) | Atomic structure; electronic configuration |
| 10 | `chemistry-bonding` | Chemistry | Ionic vs covalent (`bond-explorer`) | Chemical bonding: ionic, covalent, metallic |
| 11 | `chemistry-equations` | Chemistry | Equation balancer (`equation-balancer-explorer`) | Balancing equations and calculations from equations |

## Equations, values and question keys checked

### 1. biology-genetics — Punnett square
- Lab: Tt × Tt gametes give TT, Tt, Tt, tt → **3 tall : 1 short**; Tt × tt → **1 tall : 1 short**. Squares are built from the gametes entered, so ratios are computed, not hard-coded.
- Keys: 1 heterozygous = **Tt** (B); 2 Tt × tt heterozygotes = **1/2** (A); 3 sex determined by **father’s sperm** (D); 4 Tt × Tt short = **1/4** (C); 5 F₂ ratio **3 : 1** (B). All correct.

### 2. physics-moments — Lever
- Lab: moment = F × d; equilibrium when F₁d₁ = F₂d₂ → effort = load × load arm ÷ effort arm. Direction logic: clockwise = anticlockwise.
- Keys: 1 unit **N·m** (B); 2 moment = 20 × 0.5 = **10 N·m** (C); 3 sum of clockwise = sum of anticlockwise (D); 4 wheelbarrow is **class 2** (B); 5 2 × 30 = 3 × d → d = **20 cm** (A). All correct.

### 3. chemistry-acids — pH explorer
- Lab: pH = −log₁₀[H⁺]; [H⁺] = 10^(−pH). At 25 °C pH 7 neutral; each pH unit = ×10 change in [H⁺]. Indicator colours shown with text labels.
- Keys: 1 acid **produces H⁺ ions** (A); 2 weak acid **CH₃COOH** (C); 3 pH 4 is **acidic** (D); 4 carbonate + acid → **CO₂** (A); 5 buffer **resists small pH changes** (B). All correct.

### 4. trigonometry-0-to-360 — Unit circle
- Lab: (cos θ, sin θ) on a radius-1 circle; tan θ = sin θ / cos θ, **undefined at 90° and 270°**; DOM is not rendered for invalid states. Signs by quadrant: Q1 all +, Q2 sin +, Q3 tan +, Q4 cos +.
- Keys: 1 sin 90° = **1** (C); 2 cos 180° = **−1** (A); 3 third-quadrant tan = **positive** (D); 4 tan 45° + sin 30° = 1 + 0.5 = **1.5** (B); 5 max sin θ = **1** (D). All correct.

### 5. physics-motion — Velocity–time graph
- Lab: v = u + at; s = ut + ½at²; gradient = acceleration; area under line = distance. Sliders u 0–20 m/s, a 0–5 m/s², t 0–10 s.
- Keys: 1 distance–time gradient = **speed** (B); 2 (16 − 4)/3 = **4 m/s²** (A); 3 area under v–t = **distance** (C); 4 s = 10×4 + ½×3×16 = **64 m** (C); 5 vector = **displacement** (D). All correct.

### 6. physics-waves — Wave speed
- Lab: v = fλ; T = 1/f. Diagram is labelled “not to scale”; only the numerical readout carries the real values.
- Keys: 1 successive crests = **wavelength** (C); 2 v = 20 × 15 = **300 m/s** (A); 3 **sound** cannot travel through a vacuum (C); 4 T = 1/500 = **0.002 s** (D); 5 echo 2 s → 340 × 2 / 2 = **340 m** (B). All correct.

### 7. physics-light — Reflection and refraction
- Lab: reflection r = i; refraction n₁ sin i = n₂ sin r with air n = 1, glass n = 1.5. Glass→air critical angle = sin⁻¹(1/1.5) ≈ **41.8°**; above it the readout reports total internal reflection.
- Keys: 1 plane-mirror image **virtual and laterally inverted** (B); 2 air→glass bends **towards the normal** (A); 3 least refracted colour **red** (C); 4 diverging lens corrects **short sight** (D); 5 TIR when i **greater than the critical angle** (B). All correct.

### 8. physics-current — Series & parallel
- Lab: series R = R₁ + R₂; parallel 1/R = 1/R₁ + 1/R₂; I = V/R per branch at fixed 6 V. Parallel equivalent is always below the smaller resistor; branch currents sum to total.
- Keys: 1 unit **ohm** (C); 2 series 2+3+5 = **10 Ω** (A); 3 4 Ω ∥ 4 Ω = **2 Ω** (B); 4 P = 240 × 5 = **1200 W** (D); 5 lost volts from **internal resistance** (B). All correct.

### 9. chemistry-atomic — Atom builder
- Lab data: H (1p, 0n, 1e; 1), He (2,2,2; 2), C (6,6,6; 2,4), O (8,8,8; 2,6), Na (11,12,11; 2,8,1), Cl (17,18,17; 2,8,7). A = p + n; neutral atom electrons = protons.
- Keys: 1 atomic number = **protons** (C); 2 23 − 11 = **12 neutrons** (B); 3 isotopes differ in **neutrons** (D); 4 2,8,7 = **Group 7, Period 3** (A); 5 Na **loses one electron** (B). All correct.

### 10. chemistry-bonding — Ionic vs covalent
- Lab: NaCl (Na⁺ Cl⁻, 1 e⁻ transferred), MgO (Mg²⁺ O²⁻, 2 e⁻), Cl₂ (1 shared pair), H₂O (2 shared pairs, bent), CH₄ (4 shared pairs). Covalent substances shown are small molecules — low melting/boiling point, non-conducting. (Graphite/metals covered in lesson text, not by this lab.)
- Keys: 1 ionic = **transfer of electrons** (B); 2 covalent compound **H₂O** (C); 3 ionic property **high melting point** (D); 4 metals conduct via **delocalised electrons** (B); 5 graphite conducts due to **delocalised electrons between layers** (A). All correct.

### 11. chemistry-equations — Equation balancer
- Lab reactions and simplest coefficients: CH₄ + **2**O₂ → CO₂ + **2**H₂O; **2**H₂ + O₂ → **2**H₂O; CaCO₃ → CaO + CO₂ (1,1,1); **2**Mg + O₂ → **2**MgO. Atom counters are recomputed on every change; only coefficients are editable (subscripts fixed).
- Keys: 1 **2H₂ + O₂ → 2H₂O** (C); 2 (aq) = **dissolved in water** (A); 3 2 mol H₂ reacts with **1 mol O₂** (D); 4 4 g H₂ = 2 mol → **2 mol H₂O** (B); 5 conservation of mass = **total mass reactants = total mass products** (A). All correct.

## Accessible alternatives (all 11 labs)

- **Keyboard + touch:** native `<input type="range">`, `<button>` and `<select>` controls only; buttons ≥ 32–44 px targets; no drag-only interaction.
- **Screen reader:** each SVG is `role="img"` with an `aria-label` that states the current values; readouts sit in `role="status" aria-live="polite"` so changes are announced as text.
- **No colour-only meaning:** all values also appear as words/numbers (e.g. “ionic”, “balanced”, “total internal reflection”).
- **No animation / vestibular risk:** the wave and graph explorers draw a static snapshot.
- **Without JS:** lesson text, worked examples and all 5 practice questions remain fully usable; the lab shows a “Loading the interactive lab…” note only after hydration and is not required for any answer.
- **Performance:** each lab is a lazy chunk (`React.lazy` + Suspense) scoped to its lesson; its CSS is imported only by the lab. None is loaded on the shared published lesson route.

## Sign-off (named teacher reviewer)

Reviewer name: ____________________   Date: ____________

| Lesson | Approve | Return for correction | Note |
|---|---|---|---|
| `biology-genetics` | ☐ | ☐ | |
| `physics-moments` | ☐ | ☐ | |
| `chemistry-acids` | ☐ | ☐ | |
| `trigonometry-0-to-360` | ☐ | ☐ | |
| `physics-motion` | ☐ | ☐ | |
| `physics-waves` | ☐ | ☐ | |
| `physics-light` | ☐ | ☐ | |
| `physics-current` | ☐ | ☐ | |
| `chemistry-atomic` | ☐ | ☐ | |
| `chemistry-bonding` | ☐ | ☐ | |
| `chemistry-equations` | ☐ | ☐ | |

Record the decision in the staff review queue (`/staff/review`). Approval there is attributed to the signed-in reviewer; nothing in this file substitutes for it.
