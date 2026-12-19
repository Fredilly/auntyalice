"use client";

import "./visual-lab.css";
import { useState } from "react";

/** Series: R = R1 + R2. Parallel: 1/R = 1/R1 + 1/R2. Supply 6 V. */
export default function CircuitExplorer() {
  const [mode, setMode] = useState<"series" | "parallel">("series");
  const [r1, setR1] = useState(6);
  const [r2, setR2] = useState(3);
  const voltage = 6;
  const equivalent = mode === "series" ? r1 + r2 : (r1 * r2) / (r1 + r2);
  const totalCurrent = voltage / equivalent;
  const i1 = mode === "series" ? totalCurrent : voltage / r1;
  const i2 = mode === "series" ? totalCurrent : voltage / r2;

  return (
    <section className="visual-lab" aria-labelledby="circuit-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="circuit-title">Series and parallel resistors</h3>
        <p>Two resistors across a {voltage} V supply. Change the resistors and the connection; the equivalent resistance and currents follow Ohm&apos;s law, <strong>V = IR</strong>.</p>
      </header>
      <div className="visual-controls">
        <label>
          R₁ (Ω)
          <input type="range" min={2} max={20} step={1} value={r1} onChange={(e) => setR1(Number(e.target.value))} aria-label="Resistor 1 in ohms" />
          <output>{r1} Ω</output>
        </label>
        <label>
          R₂ (Ω)
          <input type="range" min={2} max={20} step={1} value={r2} onChange={(e) => setR2(Number(e.target.value))} aria-label="Resistor 2 in ohms" />
          <output>{r2} Ω</output>
        </label>
        <button type="button" className="visual-button" onClick={() => setMode(mode === "series" ? "parallel" : "series")} aria-pressed={mode === "parallel"}>
          {mode === "series" ? "Switch to parallel" : "Switch to series"}
        </button>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 340 150" role="img" aria-label={mode === "series" ? `Series circuit: ${r1} ohm and ${r2} ohm resistors in one loop across a ${voltage} volt supply` : `Parallel circuit: ${r1} ohm and ${r2} ohm resistors in two branches across a ${voltage} volt supply`}>
          <g fill="none" stroke="#141110" strokeWidth="2.5" strokeLinecap="round">
            {mode === "series" ? (
              <>
                <path d="M30 120 H60 V40 H105 M125 40 H165 V40 H205 M225 40 H280 V120 H30" />
                <rect x="105" y="25" width="20" height="30" fill="#FFF7F0" />
                <rect x="205" y="25" width="20" height="30" fill="#FFF7F0" />
                <path d="M170 120 v-16 m-8 8 h16" stroke="#F26B0F" />
              </>
            ) : (
              <>
                <path d="M30 120 V40 H80 M80 40 V120 M80 40 H160 V120 M80 120 H160 M160 40 H280 V120 H30" />
                <rect x="70" y="66" width="20" height="30" fill="#FFF7F0" />
                <rect x="150" y="66" width="20" height="30" fill="#FFF7F0" />
                <path d="M200 120 v-16 m-8 8 h16" stroke="#F26B0F" />
              </>
            )}
          </g>
          <text x="90" y="84" fontSize="10" fontFamily="Arial, sans-serif" fill="#175B77">R₁ {r1} Ω</text>
          <text x={mode === "series" ? 205 : 170} y={mode === "series" ? 84 : 50} fontSize="10" fontFamily="Arial, sans-serif" fill="#175B77">R₂ {r2} Ω</text>
          <text x="20" y="140" fontSize="10" fontFamily="Arial, sans-serif" fill="#5C6B70">{voltage} V supply · {mode}</text>
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          <p><strong>{mode === "series" ? "Series" : "Parallel"} circuit</strong></p>
          <p>Equivalent resistance R = <strong>{equivalent.toFixed(2)} Ω</strong></p>
          <p>Total current I = V / R = <strong>{totalCurrent.toFixed(2)} A</strong></p>
          <p>{mode === "series" ? `Same current in both: ${totalCurrent.toFixed(2)} A. Voltages: ${(totalCurrent * r1).toFixed(2)} V and ${(totalCurrent * r2).toFixed(2)} V.` : `Branch currents: I₁ = ${i1.toFixed(2)} A, I₂ = ${i2.toFixed(2)} A (sum ${(i1 + i2).toFixed(2)} A). Both branches have ${voltage} V.`}</p>
          <p className="visual-note">{mode === "series" ? "Series adds resistance: R = R₁ + R₂, so the current is smaller than through either resistor alone." : "Parallel resistance is always less than the smallest branch resistor; current splits according to 1/R."}</p>
        </div>
      </div>
    </section>
  );
}
