"use client";
import { useEffect, useState } from "react";

const parts = [
  { id: "membrane", name: "Cell membrane", colour: "#175b77", detail: "Controls the movement of substances into and out of the cell.", plant: true, animal: true },
  { id: "cytoplasm", name: "Cytoplasm", colour: "#8b734b", detail: "Contains many of the enzymes and substances needed for cellular reactions.", plant: true, animal: true },
  { id: "nucleus", name: "Nucleus", colour: "#8452a0", detail: "Contains most of the cell’s DNA and helps regulate cell activities.", plant: true, animal: true },
  { id: "mitochondria", name: "Mitochondria", colour: "#ae4519", detail: "Site of most aerobic respiration in eukaryotic cells, producing ATP for cellular activities.", plant: true, animal: true },
  { id: "ribosomes", name: "Ribosomes", colour: "#69582d", detail: "Build proteins from amino acids.", plant: true, animal: true },
  { id: "wall", name: "Cell wall", colour: "#397342", detail: "A cellulose-rich outer layer that supports the plant cell and resists excessive expansion.", plant: true, animal: false },
  { id: "chloroplast", name: "Chloroplast", colour: "#397342", detail: "Contains chlorophyll and carries out photosynthesis. Not every plant cell contains chloroplasts.", plant: true, animal: false },
  { id: "vacuole", name: "Large central vacuole", colour: "#287994", detail: "Stores cell sap and helps maintain turgor pressure in many mature plant cells.", plant: true, animal: false },
] as const;
type Part = typeof parts[number];
type Kind = "plant" | "animal";

export default function CellExplorer() {
  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const [kind, setKind] = useState<Kind>("plant");
  const [selected, setSelected] = useState<Part["id"]>("nucleus");
  const [seen, setSeen] = useState<Part["id"][]>(["nucleus"]);
  const [answer, setAnswer] = useState<string | null>(null);
  const available = parts.filter(p => p[kind]);
  const current = available.find(p => p.id === selected) ?? available[0];
  const choose = (id: Part["id"]) => {
    setSelected(id);
    setSeen(old => old.includes(id) ? old : [...old, id]);
  };
  const active = (id: Part["id"]) => current.id === id ? 3.5 : 1.6;
  const outline = (id: Part["id"]) => current.id === id ? "#141110" : "#688177";
  if (!interactive) return <section className="cell-explorer cell-fallback" aria-labelledby="cell-explorer-title">
    <header><p className="lx-eyebrow">CELL STRUCTURE</p><h2 id="cell-explorer-title">Explore a cell</h2><p>While the interactive lab loads, you can explore the structures using these expandable notes.</p></header>
    {(["plant", "animal"] as const).map(type => <details key={type} open={type === "plant"}><summary>{type === "plant" ? "Plant cell" : "Animal cell"}</summary>{parts.filter(p => p[type]).map(p => <details key={p.id}><summary>{p.name}</summary><p>{p.detail}</p></details>)}</details>)}
    <details><summary>Quick check: Which structure makes proteins?</summary><p>Ribosomes assemble amino acids into proteins.</p></details>
  </section>;
  return <section className="cell-explorer" data-interactive-ready="true" aria-labelledby="cell-explorer-title">
    <header><p className="lx-eyebrow">INTERACTIVE LAB</p><h2 id="cell-explorer-title">Explore a cell</h2><p>Switch cell type, then select a structure to discover its function.</p></header>
    <div className="cell-tabs" role="group" aria-label="Cell type">
      {(["plant","animal"] as const).map(type => <button type="button" key={type} aria-pressed={kind === type} onClick={() => { setKind(type); choose("nucleus"); }}>{type === "plant" ? "Plant cell" : "Animal cell"}</button>)}
    </div>
    <div className="cell-lab-grid">
      <div className="cell-canvas">
        <svg viewBox="0 0 320 240" role="img" aria-label={kind === "plant" ? "Schematic plant cell showing cell wall, membrane, nucleus, vacuole, chloroplasts, mitochondria and ribosomes" : "Schematic animal cell showing membrane, nucleus, cytoplasm, mitochondria and ribosomes"}>
          <g strokeLinejoin="round">
          {kind === "plant" ? <>
            <rect x="16" y="15" width="288" height="210" rx="24" fill="#c9e7b9" stroke={outline("wall")} strokeWidth={active("wall")}/>
            <rect x="26" y="25" width="268" height="190" rx="19" fill={current.id==="cytoplasm"?"#ffe8ae":"#f5faeb"} stroke={outline("membrane")} strokeWidth={active("membrane")}/>
            <path d="M125 52Q146 35 204 45T252 85V156Q234 195 174 187T126 155Z" fill="#c9e6f6" stroke={outline("vacuole")} strokeWidth={active("vacuole")}/>
            {[[70,57],[252,53],[263,176],[80,190]].map(([x,y])=><g key={x} transform={"translate("+x+" "+y+")"}><ellipse rx="18" ry="10" fill="#8ecb77" stroke={outline("chloroplast")} strokeWidth={active("chloroplast")}/><path d="M-9 -4v8m6-8v8m6-8v8m6-8v8" stroke="#397342" strokeWidth="1.5"/></g>)}
          </> : <path d="M47 45Q105 6 182 23T286 90Q310 170 242 205T87 211Q15 187 24 110T47 45Z" fill={current.id==="cytoplasm"?"#ffe8ae":"#fff0dd"} stroke={outline("membrane")} strokeWidth={active("membrane")}/>}
          <circle cx={kind==="plant"?85:145} cy={kind==="plant"?119:113} r="34" fill="#ded0f2" stroke={outline("nucleus")} strokeWidth={active("nucleus")}/>
          <circle cx={kind==="plant"?85:145} cy={kind==="plant"?119:113} r="12" fill="#9673b3"/>
          {[[57,163],[254,121],[155,203]].map(([x,y])=><g key={x} transform={"translate("+x+" "+y+") rotate(-25)"}><ellipse rx="17" ry="9" fill="#f5b18f" stroke={outline("mitochondria")} strokeWidth={active("mitochondria")}/><path d="M-10 0q4-9 8 0t8 0t6 0" fill="none" stroke="#ae4519" strokeWidth="1.5"/></g>)}
          {[[105,45],[112,57],[99,64],[47,94],[52,105],[227,199],[239,191]].map(([x,y])=><circle key={x+":"+y} cx={x} cy={y} r={current.id==="ribosomes"?4:2.4} fill="#69582d"/>)}
          </g>
        </svg>
        <small>Illustration, not to scale · typical cells</small>
      </div>
      <div className="cell-controls">
    <div className="cell-parts" role="group" aria-label="Select cell structure">
      {available.map(p => <button type="button" key={p.id} aria-pressed={current.id===p.id} onClick={()=>choose(p.id)}><span style={{background:p.colour}} aria-hidden="true"/>{p.name}</button>)}
    </div>
    <p className="cell-progress">{seen.length} of {parts.length} structures explored across both cell types.</p>
      </div>
      <div className="cell-detail" aria-live="polite">
        <span className="cell-detail-label">SELECTED STRUCTURE</span>
        <h3 style={{color:current.colour}}>{current.name}</h3>
        <p>{current.detail}</p>
        <span className="cell-shared">{current.animal ? "Found in typical plant and animal cells" : "Plant-cell feature in this comparison"}</span>
      </div>
    </div>

    <div className="cell-check">
      <h3>Quick check</h3><p>Which structure makes proteins?</p>
      <div className="cell-parts" role="group" aria-label="Quick check answers">{["Nucleus","Ribosomes","Cell membrane"].map(option=><button type="button" key={option} aria-pressed={answer===option} onClick={()=>setAnswer(option)}>{option}</button>)}</div>
      {answer && <p role="status">{answer==="Ribosomes" ? "Correct. Ribosomes assemble amino acids into proteins." : "Try again. Think about the structure responsible for protein synthesis."}</p>}
    </div>
  </section>;
}
