"use client";

import "./visual-lab.css";
import { useState } from "react";

type ElementRow = { symbol: string; name: string; protons: number; neutrons: number; electrons: number; shells: number[] };
const ELEMENTS: ElementRow[] = [
  { symbol: "H", name: "Hydrogen", protons: 1, neutrons: 0, electrons: 1, shells: [1] },
  { symbol: "He", name: "Helium", protons: 2, neutrons: 2, electrons: 2, shells: [2] },
  { symbol: "C", name: "Carbon", protons: 6, neutrons: 6, electrons: 6, shells: [2, 4] },
  { symbol: "O", name: "Oxygen", protons: 8, neutrons: 8, electrons: 8, shells: [2, 6] },
  { symbol: "Na", name: "Sodium", protons: 11, neutrons: 12, electrons: 11, shells: [2, 8, 1] },
  { symbol: "Cl", name: "Chlorine", protons: 17, neutrons: 18, electrons: 17, shells: [2, 8, 7] },
];

/** Shell model: electrons fill 2, 8, 8…; a neutral atom has protons = electrons. */
export default function AtomExplorer() {
  const [symbol, setSymbol] = useState("Na");
  const el = ELEMENTS.find((e) => e.symbol === symbol) ?? ELEMENTS[0];
  const cx = 150, cy = 92;
  const shellRadii = [26, 46, 66];

  return (
    <section className="visual-lab" aria-labelledby="atom-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="atom-title">Inside an atom: protons, neutrons and electrons</h3>
        <p>The nucleus holds the protons and neutrons; electrons occupy shells around it. In a neutral atom, electrons = protons; the mass number A = protons + neutrons.</p>
      </header>
      <div className="visual-controls">
        <label>
          Element
          <select value={symbol} onChange={(e) => setSymbol(e.target.value)} aria-label="Choose an element">
            {ELEMENTS.map((e) => <option key={e.symbol} value={e.symbol}>{e.name} ({e.symbol})</option>)}
          </select>
        </label>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 300 184" role="img" aria-label={`${el.name} atom with ${el.protons} protons, ${el.neutrons} neutrons and ${el.electrons} electrons in shells ${el.shells.join(", ")}`}>
          {el.shells.map((count, si) => {
            const radius = shellRadii[si];
            return (
              <g key={si}>
                <circle cx={cx} cy={cy} r={radius} fill="none" stroke="#9FB3B8" strokeWidth="1.5" />
                {Array.from({ length: count }, (_, i) => {
                  const angle = (i / count) * 2 * Math.PI - Math.PI / 2;
                  return <circle key={i} cx={cx + radius * Math.cos(angle)} cy={cy + radius * Math.sin(angle)} r="3.4" fill="#F26B0F" />;
                })}
              </g>
            );
          })}
          <circle cx={cx} cy={cy} r="14" fill="#175B77" />
          <text x={cx} y={cy + 4} textAnchor="middle" fontSize="10" fill="#fff" fontFamily="Arial, sans-serif">{el.symbol}</text>
          <text x="8" y="176" fontSize="9" fill="#5C6B70" fontFamily="Arial, sans-serif">orange = electrons · centre = nucleus</text>
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          <p><strong>{el.name} ({el.symbol})</strong> · Z = {el.protons}</p>
          <p>Protons p = {el.protons} · Neutrons n = {el.neutrons} · Electrons e⁻ = {el.electrons}</p>
          <p>Mass number A = p + n = {el.protons} + {el.neutrons} = <strong>{el.protons + el.neutrons}</strong></p>
          <p>Electronic configuration: <strong>{el.shells.join(", ")}</strong></p>
          <p className="visual-note">Isotopes of the same element have the same protons and electrons but different numbers of neutrons.</p>
        </div>
      </div>
    </section>
  );
}
