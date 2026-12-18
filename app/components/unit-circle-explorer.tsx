"use client";

import "./visual-lab.css";

import { useState } from "react";

/** Unit circle: (x, y) = (cos θ, sin θ); tan θ = sin θ / cos θ, undefined at 90° and 270°. */
export default function UnitCircleExplorer() {
  const [angle, setAngle] = useState(30);
  const rad = (angle * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const tangentUndefined = angle % 180 === 90;
  const tan = tangentUndefined ? null : Math.tan(rad);
  const quadrant = angle === 0 || angle === 360 ? "positive x-axis" : angle === 90 ? "positive y-axis" : angle === 180 ? "negative x-axis" : angle === 270 ? "negative y-axis"
    : angle < 90 ? "first quadrant" : angle < 180 ? "second quadrant" : angle < 270 ? "third quadrant" : "fourth quadrant";

  const r = 84;
  const cx = 118;
  const cy = 104;
  const px = cx + r * cos;
  const py = cy - r * sin;
  const fmt = (v: number) => (Math.abs(v) < 1e-10 ? "0" : v.toFixed(3).replace(/0+$/, "").replace(/\.$/, ""));

  return (
    <section className="visual-lab" aria-labelledby="unit-circle-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="unit-circle-title">The unit circle: sine, cosine and tangent</h3>
        <p>Turn the angle. The point on the circle is <strong>(cos θ, sin θ)</strong> — it explains every sign and both graphs.</p>
      </header>
      <div className="visual-controls">
        <label className="visual-slider-wide">
          Angle θ
          <input type="range" min={0} max={360} step={5} value={angle} onChange={(e) => setAngle(Number(e.target.value))} aria-label="Angle in degrees from 0 to 360" />
          <output>{angle}°</output>
        </label>
      </div>
      <div className="visual-circle-wrap">
        <svg viewBox="0 0 240 208" role="img" aria-label={`Unit circle with angle ${angle} degrees: the point is at cosine ${fmt(cos)}, sine ${fmt(sin)}`}>
          <line x1="20" y1={cy} x2="216" y2={cy} stroke="#9FB3B8" strokeWidth="1.5" />
          <line x1={cx} y1="12" x2={cx} y2="196" stroke="#9FB3B8" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#141110" strokeWidth="2" />
          <line x1={cx} y1={cy} x2={px} y2={py} stroke="#F26B0F" strokeWidth="2.5" />
          <line x1={px} y1={py} x2={px} y2={cy} stroke="#175B77" strokeWidth="2" strokeDasharray="4 3" />
          <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#175B77" strokeWidth="2" strokeDasharray="4 3" />
          <circle cx={px} cy={py} r="5" fill="#F26B0F" stroke="#fff" strokeWidth="1.5" />
          <text x="208" y={cy - 6} fontSize="11" fill="#5C6B70" fontFamily="Arial, sans-serif">1</text>
          <text x={cx - 4} y="20" fontSize="11" fill="#5C6B70" fontFamily="Arial, sans-serif">1</text>
          <text x="176" y={cy + 16} fontSize="10" fill="#175B77" fontFamily="Arial, sans-serif">cos θ</text>
          <text x={cx + 6} y="34" fontSize="10" fill="#175B77" fontFamily="Arial, sans-serif">sin θ</text>
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          <p><strong>{quadrant}</strong> · θ = {angle}°</p>
          <p>cos θ = <strong>{fmt(cos)}</strong></p>
          <p>sin θ = <strong>{fmt(sin)}</strong></p>
          <p>tan θ = <strong>{tan === null ? "undefined" : fmt(tan)}</strong></p>
          <p className="visual-note">Signs: in the second quadrant sine is positive and cosine negative; in the third both are negative; in the fourth only cosine is positive.</p>
        </div>
      </div>
    </section>
  );
}
