"use client";

import "./visual-lab.css";
import { useState } from "react";

type Mode = "reflection" | "air-glass" | "glass-air";
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;

/** Reflection: r = i. Refraction: n₁ sin i = n₂ sin r (Snell's law); total internal reflection when sin r > 1. */
export default function LightRayExplorer() {
  const [mode, setMode] = useState<Mode>("reflection");
  const [incidence, setIncidence] = useState(30);
  const n1 = mode === "air-glass" ? 1 : 1.5;
  const n2 = mode === "glass-air" ? 1 : 1.5;

  let refracted: number | null = null;
  let totalInternal = false;
  if (mode === "reflection") refracted = incidence;
  else {
    const sinR = (n1 * Math.sin(incidence * RAD)) / n2;
    if (sinR > 1) totalInternal = true;
    else refracted = Math.asin(sinR) * DEG;
  }
  const critical = n1 > n2 ? Math.asin(n2 / n1) * DEG : null;

  const theta = incidence * RAD;
  const r = 62;
  const bx = 160;
  const by = 80;
  const ix = bx - r * Math.sin(theta);
  const iy = mode === "glass-air" ? by + r * Math.cos(theta) : by - r * Math.cos(theta);
  const rx = bx + r * Math.sin(theta);
  const ry = mode === "reflection" ? by - r * Math.cos(theta) : null;
  const fx = bx + r * Math.sin((refracted ?? 0) * RAD);
  const fy = mode === "air-glass" ? by + r * Math.cos((refracted ?? 0) * RAD) : by - r * Math.cos((refracted ?? 0) * RAD);

  return (
    <section className="visual-lab" aria-labelledby="light-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="light-title">Reflection and refraction: angles measured from the normal</h3>
        <p>Move the incident ray. In reflection the angle of reflection equals the angle of incidence. At a boundary, Snell&apos;s law applies: <strong>n₁ sin i = n₂ sin r</strong> (air n = 1, glass n = 1.5).</p>
      </header>
      <div className="visual-controls">
        <label>
          Angle i
          <input type="range" min={0} max={80} step={1} value={incidence} onChange={(e) => setIncidence(Number(e.target.value))} aria-label="Angle of incidence in degrees" />
          <output>{incidence}°</output>
        </label>
        <div role="group" aria-label="Ray case" className="visual-modes">
          {([["reflection", "Plane mirror"], ["air-glass", "Air → glass"], ["glass-air", "Glass → air"]] as [Mode, string][]).map(([id, label]) => (
            <button type="button" key={id} className={mode === id ? "visual-button" : "visual-button secondary"} aria-pressed={mode === id} onClick={() => setMode(id)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 320 160" role="img" aria-label={refracted === null ? `Total internal reflection at ${incidence} degrees incidence in glass` : `Ray at ${incidence} degrees to the normal; ${mode === "reflection" ? "angle of reflection" : "angle of refraction"} ${refracted.toFixed(1)} degrees`}>
          <line x1="10" y1={by} x2="310" y2={by} stroke="#141110" strokeWidth="2" />
          <line x1={bx} y1="10" x2={bx} y2="150" stroke="#9FB3B8" strokeDasharray="4 3" />
          <line x1={ix} y1={iy} x2={bx} y2={by} stroke="#F26B0F" strokeWidth="2.5" />
          {mode !== "air-glass" && (
            <line x1={bx} y1={by} x2={rx} y2={ry ?? by + r * Math.cos(theta)} stroke={mode === "glass-air" ? "#9D4317" : "#175B77"} strokeWidth="2.5" />
          )}
          {mode !== "reflection" && refracted !== null && (
            <line x1={bx} y1={by} x2={fx} y2={fy} stroke="#2E8B57" strokeWidth="2.5" />
          )}
          <text x="196" y="18" fontSize="9" fill="#5C6B70" fontFamily="Arial, sans-serif">normal</text>
          <text x={bx - r * Math.sin(theta) + 4} y={by - 6} fontSize="9" fill="#F26B0F" fontFamily="Arial, sans-serif">i={incidence}°</text>
          {mode !== "reflection" && refracted !== null && (
            <text x={bx + 6} y={by + (mode === "air-glass" ? 18 : -10)} fontSize="9" fill="#2E8B57" fontFamily="Arial, sans-serif">r={refracted.toFixed(1)}°</text>
          )}
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          {mode === "reflection" ? (
            <>
              <p>Angle of incidence i = {incidence}°; angle of reflection r = <strong>{incidence}°</strong></p>
              <p className="visual-note">Law of reflection: i = r, and the incident ray, reflected ray and normal are in one plane.</p>
            </>
          ) : totalInternal ? (
            <>
              <p><strong>Total internal reflection</strong> — no light emerges into the air.</p>
              <p>Glass → air critical angle ≈ <strong>{critical?.toFixed(1)}°</strong>; i = {incidence}° is beyond it.</p>
              <p className="visual-note">Total internal reflection needs the ray to travel from a denser to a less dense medium at an angle greater than the critical angle.</p>
            </>
          ) : (
            <>
              <p>{n1} sin {incidence}° = {n2} sin r → r = <strong>{refracted?.toFixed(1)}°</strong></p>
              <p className="visual-note">Going into the denser medium the ray bends towards the normal (r {'<'} i); leaving it, away from the normal.{critical ? ` Critical angle ≈ ${critical.toFixed(1)}°.` : ""}</p>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
