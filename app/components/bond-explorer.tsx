"use client";

import "./visual-lab.css";
import { useState } from "react";

type Bond = {
  id: string; label: string; kind: "ionic" | "covalent";
  donor?: string; acceptor?: string; ions?: [string, string, string]; // [metal ion, non-metal ion, transfer description]
  shared?: { centre: string; outer: string[]; pairs: number };
  property: string;
};

const BONDS: Bond[] = [
  { id: "NaCl", label: "NaCl — sodium chloride", kind: "ionic", ions: ["Na⁺", "Cl⁻", "Na loses 1 e⁻ → Na⁺; Cl gains 1 e⁻ → Cl⁻"], property: "Giant ionic lattice: high melting point; conducts when molten or aqueous, not as a solid." },
  { id: "MgO", label: "MgO — magnesium oxide", kind: "ionic", ions: ["Mg²⁺", "O²⁻", "Mg loses 2 e⁻ → Mg²⁺; O gains 2 e⁻ → O²⁻"], property: "Giant ionic lattice: very high melting point; conducts when molten or aqueous." },
  { id: "Cl2", label: "Cl₂ — chlorine", kind: "covalent", shared: { centre: "Cl", outer: ["Cl"], pairs: 1 }, property: "Simple molecule with a single shared pair; weak forces between molecules, so low boiling point; does not conduct." },
  { id: "H2O", label: "H₂O — water", kind: "covalent", shared: { centre: "O", outer: ["H", "H"], pairs: 2 }, property: "Bent simple molecule; two O–H shared pairs; low boiling point; does not conduct." },
  { id: "CH4", label: "CH₄ — methane", kind: "covalent", shared: { centre: "C", outer: ["H", "H", "H", "H"], pairs: 4 }, property: "Simple molecule; four C–H shared pairs; low boiling point; does not conduct." },
];

export default function BondExplorer() {
  const [id, setId] = useState("NaCl");
  const bond = BONDS.find((b) => b.id === id) ?? BONDS[0];

  return (
    <section className="visual-lab" aria-labelledby="bond-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="bond-title">Ionic and covalent bonding</h3>
        <p>Metal + non-metal: electrons are <strong>transferred</strong> and ions are held by electrostatic attraction. Non-metal + non-metal: electrons are <strong>shared</strong> in pairs.</p>
      </header>
      <div className="visual-controls">
        <label>
          Substance
          <select value={id} onChange={(e) => setId(e.target.value)} aria-label="Choose a substance">
            {BONDS.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
        </label>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 320 150" role="img" aria-label={bond.kind === "ionic" ? `${bond.id} ionic bonding: ${bond.ions?.[0]} and ${bond.ions?.[1]} held by electrostatic attraction` : `${bond.id} covalent bonding: ${bond.shared?.outer.length} shared electron pair${(bond.shared?.outer.length ?? 0) > 1 ? "s" : ""} around ${bond.shared?.centre}`}>
          {bond.kind === "ionic" && bond.ions ? (
            <>
              <circle cx="95" cy="72" r="30" fill="#FCE8D9" stroke="#9D4317" strokeWidth="2" />
              <text x="95" y="78" textAnchor="middle" fontSize="17" fontWeight="700" fill="#9D4317" fontFamily="Arial, sans-serif">{bond.ions[0]}</text>
              <circle cx="225" cy="72" r="30" fill="#E3F0FA" stroke="#175B77" strokeWidth="2" />
              <text x="225" y="78" textAnchor="middle" fontSize="17" fontWeight="700" fill="#175B77" fontFamily="Arial, sans-serif">{bond.ions[1]}</text>
              <path d="M140 72 H180 m-8 -6 l8 6 l-8 6" stroke="#141110" strokeWidth="2" fill="none" />
              <text x="160" y="58" textAnchor="middle" fontSize="9" fill="#5C6B70" fontFamily="Arial, sans-serif">electrostatic attraction</text>
            </>
          ) : bond.shared ? (
            <>
              <circle cx="160" cy="72" r="32" fill="#E4F3EA" stroke="#2E8B57" strokeWidth="2" />
              <text x="160" y="78" textAnchor="middle" fontSize="16" fontWeight="700" fill="#1B5E3A" fontFamily="Arial, sans-serif">{bond.shared.centre}</text>
              {bond.shared.outer.map((o, i) => {
                const x = bond.shared!.outer.length === 1 ? 62 : 160 + 96 * Math.cos((i / bond.shared!.outer.length) * 2 * Math.PI + Math.PI);
                const y = bond.shared!.outer.length === 1 ? 72 : 72 + 48 * Math.sin((i / bond.shared!.outer.length) * 2 * Math.PI + Math.PI);
                const type = bond.id === "Cl2" ? "Cl" : "H";
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r="18" fill="#FFF7F0" stroke="#9D4317" strokeWidth="2" />
                    <text x={x} y={y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#9D4317" fontFamily="Arial, sans-serif">{type}</text>
                    <line x1={x} y1={y} x2={160} y2={72} stroke="#5C6B70" strokeWidth="1" strokeDasharray="2 2" />
                  </g>
                );
              })}
            </>
          ) : null}
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          <p><strong>{bond.kind === "ionic" ? "Ionic bond" : "Covalent bond"}</strong> · {bond.id}</p>
          <p>{bond.kind === "ionic" ? bond.ions?.[2] : `${bond.shared?.pairs} shared pair${(bond.shared?.pairs ?? 0) > 1 ? "s" : ""} between ${bond.shared?.centre} and ${bond.shared?.outer.join(", ")}`}</p>
          <p className="visual-note">{bond.property}</p>
        </div>
      </div>
    </section>
  );
}
