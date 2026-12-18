"use client";

import "./visual-lab.css";

import { useState } from "react";

/**
 * Principle of moments: a load on one side balances an effort on the other when
 * load × load-arm = effort × effort-arm. The beam is drawn in equilibrium; the
 * required effort is derived, never chosen, so the physics stays exact.
 */
export default function LeverExplorer() {
  const [load, setLoad] = useState(120);      // N
  const [loadArm, setLoadArm] = useState(0.8); // m from the fulcrum
  const [effortArm, setEffortArm] = useState(1.6); // m from the fulcrum

  const loadMoment = load * loadArm;
  const effort = loadMoment / effortArm; // N, balances the load moment
  const total = loadArm + effortArm;
  const fulcrumX = 40 + 260 * (loadArm / total);
  const beamY = 70;
  const leftX = 40;
  const rightX = 300;
  const scale = (v: number) => v.toFixed(2).replace(/\.?0+$/, "");

  return (
    <section className="visual-lab" aria-labelledby="lever-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="lever-title">Balance a lever: moments in equilibrium</h3>
        <p>Move the load and the two arms. The effort needed to balance the beam is calculated from <strong>load × load arm = effort × effort arm</strong>.</p>
      </header>
      <div className="visual-controls visual-controls-wide">
        <label>
          Load (N)
          <input type="range" min={20} max={500} step={10} value={load} onChange={(e) => setLoad(Number(e.target.value))} aria-label="Load in newtons" />
          <output>{load} N</output>
        </label>
        <label>
          Load arm (m)
          <input type="range" min={0.2} max={2} step={0.1} value={loadArm} onChange={(e) => setLoadArm(Number(e.target.value))} aria-label="Load arm in metres" />
          <output>{scale(loadArm)} m</output>
        </label>
        <label>
          Effort arm (m)
          <input type="range" min={0.2} max={2} step={0.1} value={effortArm} onChange={(e) => setEffortArm(Number(e.target.value))} aria-label="Effort arm in metres" />
          <output>{scale(effortArm)} m</output>
        </label>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 340 130" role="img" aria-label={`A horizontal lever in balance: a ${load} newton load ${scale(loadArm)} metres left of the fulcrum is balanced by a ${effort.toFixed(1)} newton effort ${scale(effortArm)} metres right of the fulcrum`}>
          <line x1={leftX} y1={beamY} x2={rightX} y2={beamY} stroke="#141110" strokeWidth="6" strokeLinecap="round" />
          <polygon points={`${fulcrumX - 14},100 ${fulcrumX + 14},100 ${fulcrumX},${beamY + 4}`} fill="#F26B0F" stroke="#141110" strokeWidth="1.5" />
          <line x1="40" y1="106" x2="300" y2="106" stroke="#C9BFB5" strokeWidth="1" />
          <line x1={leftX} y1={beamY} x2={leftX} y2={beamY - 26} stroke="#175B77" strokeWidth="2" />
          <rect x={leftX - 17} y={beamY - 42} width="34" height="18" rx="4" fill="#175B77" />
          <text x={leftX} y={beamY - 29} textAnchor="middle" fontSize="9" fill="#fff" fontFamily="Arial, sans-serif">{load} N</text>
          <line x1={rightX} y1={beamY} x2={rightX} y2={beamY + 26} stroke="#9D4317" strokeWidth="2" />
          <path d={`M${rightX} ${beamY + 26} v-14 m-4 6 l4 -6 l4 6`} stroke="#9D4317" strokeWidth="2" fill="none" />
          <text x={rightX} y={beamY + 42} textAnchor="middle" fontSize="9" fill="#9D4317" fontFamily="Arial, sans-serif">{effort.toFixed(1)} N</text>
          <text x={(leftX + fulcrumX) / 2} y="120" textAnchor="middle" fontSize="9" fill="#5C6B70" fontFamily="Arial, sans-serif">{scale(loadArm)} m</text>
          <text x={(fulcrumX + rightX) / 2} y="120" textAnchor="middle" fontSize="9" fill="#5C6B70" fontFamily="Arial, sans-serif">{scale(effortArm)} m</text>
        </svg>
        <div className="visual-readout">
          <p><strong>Load moment:</strong> {scale(loadArm)} m × {load} N = <strong>{scale(loadMoment)} N m</strong> (clockwise)</p>
          <p><strong>Effort needed:</strong> {scale(loadMoment)} ÷ {scale(effortArm)} = <strong>{effort.toFixed(1)} N</strong> (anticlockwise)</p>
          <p className="visual-note">
            {effortArm > loadArm
              ? `The effort arm is longer, so the effort (${effort.toFixed(1)} N) is smaller than the load (${load} N) — a force multiplier.`
              : effortArm < loadArm
                ? `The effort arm is shorter, so the effort (${effort.toFixed(1)} N) is larger than the load (${load} N) — useful for speed and distance.`
                : "The arms are equal, so the effort equals the load."}
          </p>
        </div>
      </div>
    </section>
  );
}
