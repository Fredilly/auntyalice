"use client";

import "./visual-lab.css";

import { useState } from "react";

/** pH = −log10[H⁺] at 25 °C. Pure water is neutral at pH 7. */
const EXAMPLES = [
  { pH: 1.5, label: "Stomach acid" },
  { pH: 2.5, label: "Lemon juice" },
  { pH: 3, label: "Vinegar" },
  { pH: 5.5, label: "Rain water" },
  { pH: 6.5, label: "Milk" },
  { pH: 7, label: "Pure water" },
  { pH: 7.4, label: "Blood" },
  { pH: 9, label: "Baking soda" },
  { pH: 11, label: "Ammonia solution" },
  { pH: 13, label: "Bleach" },
];

function concentration(pH: number) {
  const exponent = Math.round(-pH);
  const mantissa = Math.pow(10, exponent + pH); // 10^(exponent + pH) ∈ [1, 10)
  return { mantissa, exponent };
}

export default function PhExplorer() {
  const [pH, setPH] = useState(7);
  const { mantissa, exponent } = concentration(pH);
  const nature = pH < 7 ? "Acidic" : pH > 7 ? "Alkaline" : "Neutral";
  const colour = pH < 6 ? "#D9482B" : pH < 7 ? "#E39A3B" : pH === 7 ? "#2E8B57" : pH < 9 ? "#2C7A9B" : "#5B4B9A";

  return (
    <section className="visual-lab" aria-labelledby="ph-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="ph-title">The pH scale and hydrogen-ion concentration</h3>
        <p>Move the slider. Each step of one pH unit changes [H⁺] by a factor of ten (<strong>pH = −log₁₀[H⁺]</strong>, at 25 °C).</p>
      </header>
      <div className="visual-controls">
        <label className="visual-slider-wide">
          pH
          <input type="range" min={0} max={14} step={0.5} value={pH} onChange={(e) => setPH(Number(e.target.value))} aria-label="pH value from 0 to 14" />
          <output>{pH.toFixed(1)}</output>
        </label>
      </div>
      <div className="visual-ph-wrap">
        <div className="visual-ph-scale" aria-hidden="true">
          <span>0</span><span>7</span><span>14</span>
        </div>
        <div className="visual-ph-track">
          <span className="visual-ph-marker" style={{ left: `${(pH / 14) * 100}%`, background: colour }} />
        </div>
        <div className="visual-readout" role="status" aria-live="polite">
          <p><strong>{nature}</strong> · pH {pH.toFixed(1)}</p>
          <p>[H⁺] = <strong>{mantissa.toFixed(1)} × 10<sup>{exponent}</sup> mol/dm³</strong></p>
          <p className="visual-note">
            {pH < 7 ? `Ten times less H⁺ than pH ${pH - 1 < 0 ? "—" : (pH - 1).toFixed(1)}.` : pH > 7 ? `Ten times less H⁺ than a solution at pH ${(pH - 1).toFixed(1)}; [OH⁻] is correspondingly higher.` : "At 25 °C, [H⁺] equals [OH⁻] = 1 × 10⁻⁷ mol/dm³."}
          </p>
        </div>
        <ul className="visual-ph-examples" aria-label="Common pH values at 25 degrees Celsius">
          {EXAMPLES.map((ex) => (
            <li key={ex.label} className={Math.abs(ex.pH - pH) <= 0.25 ? "is-nearest" : undefined}>
              <span className="visual-ph-dot" style={{ background: ex.pH < 7 ? "#D9482B" : ex.pH === 7 ? "#2E8B57" : ex.pH < 10 ? "#2C7A9B" : "#5B4B9A" }} />
              <span>{ex.label}</span><strong>pH {ex.pH}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
