"use client";

import "./visual-lab.css";

import { useMemo, useState } from "react";

/**
 * Monohybrid Punnett square. A is the dominant allele, a the recessive allele.
 * A cross of two heterozygous parents gives 3 dominant : 1 recessive phenotype.
 */
const GENOTYPES = ["AA", "Aa", "aa"] as const;
type Genotype = typeof GENOTYPES[number];

function gametes(g: Genotype): [string, string] {
  return [g[0], g[1]] as [string, string];
}

function phenotype(genotype: string): "dominant" | "recessive" {
  return genotype.includes("A") ? "dominant" : "recessive";
}

export default function PunnettExplorer() {
  const [parentA, setParentA] = useState<Genotype>("Aa");
  const [parentB, setParentB] = useState<Genotype>("Aa");
  const [revealed, setRevealed] = useState(false);

  const grid = useMemo(() => {
    const [a1, a2] = gametes(parentA);
    const [b1, b2] = gametes(parentB);
    return [
      [a1 + b1, a1 + b2],
      [a2 + b1, a2 + b2],
    ];
  }, [parentA, parentB]);

  const counts = useMemo(() => {
    const tally: Record<string, number> = {};
    for (const row of grid) for (const cell of row) tally[cell] = (tally[cell] ?? 0) + 1;
    return tally;
  }, [grid]);
  const dominant = grid.flat().filter((g) => phenotype(g) === "dominant").length;
  const recessive = 4 - dominant;

  return (
    <section className="visual-lab" aria-labelledby="punnett-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="punnett-title">Punnett square: one gene, two alleles</h3>
        <p>Choose each parent&apos;s genotype. <strong>A</strong> is dominant, <strong>a</strong> is recessive. Each parent passes one allele to every offspring.</p>
      </header>
      <div className="visual-controls">
        <label>
          Parent 1
          <select value={parentA} onChange={(e) => { setParentA(e.target.value as Genotype); setRevealed(false); }} aria-label="Parent 1 genotype">
            {GENOTYPES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label>
          Parent 2
          <select value={parentB} onChange={(e) => { setParentB(e.target.value as Genotype); setRevealed(false); }} aria-label="Parent 2 genotype">
            {GENOTYPES.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <button type="button" className="visual-button" onClick={() => setRevealed((r) => !r)} aria-pressed={revealed}>
          {revealed ? "Hide offspring" : "Show offspring"}
        </button>
      </div>
      <div className="visual-punnett-wrap">
        <table className="visual-punnett" aria-label={`Cross between ${parentA} and ${parentB}`}>
          <thead>
            <tr>
              <th scope="col" aria-label="gametes" />
              {gametes(parentB).map((b, i) => <th scope="col" key={i}>{b}</th>)}
            </tr>
          </thead>
          <tbody>
            {grid.map((row, r) => (
              <tr key={r}>
                <th scope="row">{gametes(parentA)[r]}</th>
                {row.map((cell, c) => (
                  <td key={c} className={revealed ? (phenotype(cell) === "dominant" ? "is-dominant" : "is-recessive") : "is-hidden"}>
                    {revealed ? cell : "?"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="visual-punnett-readout">
          {revealed ? (
            <>
              <p><strong>Genotypes:</strong> {Object.entries(counts).map(([g, n]) => `${g} × ${n}`).join(", ")}</p>
              <p><strong>Phenotypes:</strong> {dominant} dominant : {recessive} recessive</p>
              <p className="visual-note">
                {dominant === 4 ? "All offspring show the dominant trait (AA or Aa)."
                  : recessive === 4 ? "All offspring show the recessive trait (aa)."
                    : dominant === 3 ? "A 3 : 1 phenotype ratio — the classic heterozygote cross."
                      : "A 1 : 1 ratio — one parent is heterozygous and the other is aa."}
              </p>
            </>
          ) : (
            <p className="visual-note">Work out each square first: one allele from the top, one from the side. Then reveal to check.</p>
          )}
        </div>
      </div>
    </section>
  );
}
