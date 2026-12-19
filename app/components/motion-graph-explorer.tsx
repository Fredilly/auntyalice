"use client";

import "./visual-lab.css";
import { useState } from "react";

/** Uniform acceleration: v = u + at; s = ut + ½at²; the area under a v–t graph is s. */
export default function MotionGraphExplorer() {
  const [u, setU] = useState(5);
  const [a, setA] = useState(2);
  const [t, setT] = useState(4);
  const v = u + a * t;
  const s = u * t + 0.5 * a * t * t;
  const maxV = 70;
  const x = (sec: number) => 40 + (260 * sec) / 10;
  const y = (vel: number) => 130 - (110 * vel) / maxV;

  return (
    <section className="visual-lab" aria-labelledby="motion-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="motion-title">Velocity–time graph and the equations of motion</h3>
        <p>Set the initial velocity u, acceleration a and time t. The straight line has gradient <strong>a</strong> and the area under it is the distance <strong>s</strong>.</p>
      </header>
      <div className="visual-controls visual-controls-wide">
        <label>
          u (m/s)
          <input type="range" min={0} max={20} step={1} value={u} onChange={(e) => setU(Number(e.target.value))} aria-label="Initial velocity in metres per second" />
          <output>{u} m/s</output>
        </label>
        <label>
          a (m/s²)
          <input type="range" min={0} max={5} step={0.5} value={a} onChange={(e) => setA(Number(e.target.value))} aria-label="Acceleration in metres per second squared" />
          <output>{a} m/s²</output>
        </label>
        <label>
          t (s)
          <input type="range" min={0} max={10} step={0.5} value={t} onChange={(e) => setT(Number(e.target.value))} aria-label="Time in seconds" />
          <output>{t} s</output>
        </label>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 320 160" role="img" aria-label={`Velocity-time graph: starts at ${u} metres per second and reaches ${v.toFixed(1)} metres per second at ${t} seconds, gradient ${a} metres per second squared, area ${s.toFixed(1)} metres`}>
          <line x1="40" y1="130" x2="300" y2="130" stroke="#141110" strokeWidth="2" />
          <line x1="40" y1="130" x2="40" y2="20" stroke="#141110" strokeWidth="2" />
          <line x1="40" y1={y(u)} x2={x(t)} y2={y(v)} stroke="#F26B0F" strokeWidth="2.5" />
          <polygon points={`40,130 ${x(t)},130 ${x(t)},${y(v)} 40,${y(u)}`} fill="#F26B0F" opacity="0.13" />
          <circle cx={x(t)} cy={y(v)} r="4" fill="#F26B0F" />
          <line x1={x(t)} y1={y(v)} x2={x(t)} y2="130" stroke="#9FB3B8" strokeDasharray="3 3" />
          <text x="300" y="150" fontSize="10" textAnchor="end" fill="#5C6B70" fontFamily="Arial, sans-serif">time (s)</text>
          <text x="10" y="24" fontSize="10" fill="#5C6B70" fontFamily="Arial, sans-serif">v (m/s)</text>
          <text x={x(Math.min(t + 0.4, 9.4))} y="150" fontSize="10" fill="#5C6B70" fontFamily="Arial, sans-serif">t={t}</text>
          <text x={Math.max(44, x(t) - 92)} y={Math.max(18, y(v) - 8)} fontSize="10" fill="#175B77" fontFamily="Arial, sans-serif">v={v.toFixed(1)} m/s</text>
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          <p>v = u + at = {u} + {a} × {t} = <strong>{v.toFixed(1)} m/s</strong></p>
          <p>Distance s = ut + ½at² = <strong>{s.toFixed(1)} m</strong></p>
          <p>Gradient = acceleration = <strong>{a} m/s²</strong>; area under graph = {s.toFixed(1)} m</p>
          <p className="visual-note">{a === 0 ? "Constant velocity: a horizontal line, and s = ut." : "Uniform acceleration: the line rises steadily; distance is the area of the rectangle plus the triangle."}</p>
        </div>
      </div>
    </section>
  );
}
