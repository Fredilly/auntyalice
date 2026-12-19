"use client";

import "./visual-lab.css";
import { useMemo, useState } from "react";

type Species = { formula: string; atoms: Record<string, number> };
type Reaction = { id: string; name: string; left: Species[]; right: Species[]; answer: number[] };
const s = (formula: string, atoms: Record<string, number>): Species => ({ formula, atoms });

const REACTIONS: Reaction[] = [
  { id: "methane", name: "Methane burns in oxygen", left: [s("CH₄", { C: 1, H: 4 }), s("O₂", { O: 2 })], right: [s("CO₂", { C: 1, O: 2 }), s("H₂O", { H: 2, O: 1 })], answer: [1, 2, 1, 2] },
  { id: "hydrogen", name: "Hydrogen burns in oxygen", left: [s("H₂", { H: 2 }), s("O₂", { O: 2 })], right: [s("H₂O", { H: 2, O: 1 })], answer: [2, 1, 2] },
  { id: "calcium", name: "Thermal decomposition of limestone", left: [s("CaCO₃", { Ca: 1, C: 1, O: 3 })], right: [s("CaO", { Ca: 1, O: 1 }), s("CO₂", { C: 1, O: 2 })], answer: [1, 1, 1] },
  { id: "magnesium", name: "Magnesium reacts with oxygen", left: [s("Mg", { Mg: 1 }), s("O₂", { O: 2 })], right: [s("MgO", { Mg: 1, O: 1 })], answer: [2, 1, 2] },
];

export default function EquationBalancer() {
  const [reactionId, setReactionId] = useState("methane");
  const reaction = REACTIONS.find((r) => r.id === reactionId) ?? REACTIONS[0];
  const species = [...reaction.left, ...reaction.right];
  const [coeffs, setCoeffs] = useState<Record<string, number>>(() => Object.fromEntries(species.map((sp) => [sp.formula, 1])));

  function chooseReaction(id: string) {
    const next = REACTIONS.find((r) => r.id === id) ?? REACTIONS[0];
    setReactionId(id);
    setCoeffs(Object.fromEntries([...next.left, ...next.right].map((sp) => [sp.formula, 1])));
  }

  const { leftCounts, rightCounts, balanced, isSimplest } = useMemo(() => {
    const sum = (list: Species[]) => {
      const out: Record<string, number> = {};
      for (const sp of list) {
        const c = coeffs[sp.formula] ?? 1;
        for (const [el, n] of Object.entries(sp.atoms)) out[el] = (out[el] ?? 0) + n * c;
      }
      return out;
    };
    const l = sum(reaction.left), r = sum(reaction.right);
    const elements = [...new Set([...Object.keys(l), ...Object.keys(r)])];
    const ok = elements.every((el) => (l[el] ?? 0) === (r[el] ?? 0));
    const current = species.map((sp) => coeffs[sp.formula] ?? 1);
    return { leftCounts: l, rightCounts: r, balanced: ok, isSimplest: ok && current.join(",") === reaction.answer.join(",") };
  }, [coeffs, reaction, species]);

  const step = (formula: string, delta: number) =>
    setCoeffs((prev) => ({ ...prev, [formula]: Math.max(1, Math.min(8, (prev[formula] ?? 1) + delta)) }));

  const side = (list: Species[], counts: Record<string, number>) => (
    <div className="visual-equation-side">
      {list.map((sp, i) => (
        <span key={sp.formula} className="visual-species">
          {i > 0 && <span aria-hidden="true"> + </span>}
          <button type="button" className="visual-coeff" onClick={() => step(sp.formula, 1)} aria-label={`Increase coefficient of ${sp.formula} (currently ${coeffs[sp.formula] ?? 1})`}>+</button>
          <strong>{(coeffs[sp.formula] ?? 1) > 1 ? coeffs[sp.formula] : ""}{sp.formula}</strong>
          <button type="button" className="visual-coeff" onClick={() => step(sp.formula, -1)} aria-label={`Decrease coefficient of ${sp.formula}`}>−</button>
        </span>
      ))}
    </div>
  );

  return (
    <section className="visual-lab" aria-labelledby="balance-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="balance-title">Balance the equation: atoms must match on both sides</h3>
        <p>Change only the coefficients in front of each formula — never the subscripts. The counter updates as you go; the smallest whole-number set is the balanced equation.</p>
      </header>
      <div className="visual-controls">
        <label>
          Reaction
          <select value={reactionId} onChange={(e) => chooseReaction(e.target.value)} aria-label="Choose a reaction">
            {REACTIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
      </div>
      <div className="visual-equation" role="group" aria-label="Equation coefficients">
        {side(reaction.left, leftCounts)}
        <span aria-hidden="true" className="visual-arrow">→</span>
        {side(reaction.right, rightCounts)}
      </div>
      <div className="visual-readout" role="status" aria-live="polite">
        <p><strong>Atoms — left:</strong> {Object.entries(leftCounts).map(([el, n]) => `${el} ${n}`).join(", ")}</p>
        <p><strong>Atoms — right:</strong> {Object.entries(rightCounts).map(([el, n]) => `${el} ${n}`).join(", ")}</p>
        {balanced
          ? <p>{isSimplest ? "Balanced with the smallest whole-number coefficients." : "Balanced, but not the simplest set — divide by the common factor."}</p>
          : <p>Not yet balanced — adjust the coefficients until every element has the same count on both sides.</p>}
      </div>
    </section>
  );
}
