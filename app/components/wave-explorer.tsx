"use client";

import "./visual-lab.css";
import { useState } from "react";

/** v = fλ; period T = 1/f. The drawing keeps two wavelengths regardless of λ; the readout carries the real numbers. */
export default function WaveExplorer() {
  const [f, setF] = useState(4);
  const [lambda, setLambda] = useState(2);
  const speed = f * lambda;
  const period = 1 / f;
  const points = Array.from({ length: 81 }, (_, i) => {
    const px = 30 + (i * 260) / 80;
    const py = 75 - 34 * Math.sin((i / 80) * 4 * Math.PI);
    return `${px.toFixed(1)},${py.toFixed(1)}`;
  }).join(" ");

  return (
    <section className="visual-lab" aria-labelledby="wave-title" data-interactive-ready="true">
      <header>
        <p className="lx-eyebrow">INTERACTIVE CHECK</p>
        <h3 id="wave-title">Wave speed: v = fλ</h3>
        <p>A wave&apos;s speed is one wavelength per period: <strong>v = fλ</strong> and <strong>T = 1/f</strong>. Change frequency and wavelength; the wave speed is calculated for you.</p>
      </header>
      <div className="visual-controls visual-controls-wide">
        <label>
          Frequency f (Hz)
          <input type="range" min={1} max={10} step={0.5} value={f} onChange={(e) => setF(Number(e.target.value))} aria-label="Frequency in hertz" />
          <output>{f} Hz</output>
        </label>
        <label>
          Wavelength λ (m)
          <input type="range" min={0.5} max={5} step={0.5} value={lambda} onChange={(e) => setLambda(Number(e.target.value))} aria-label="Wavelength in metres" />
          <output>{lambda} m</output>
        </label>
      </div>
      <div className="visual-lever-wrap">
        <svg viewBox="0 0 320 150" role="img" aria-label={`Wave with frequency ${f} hertz and wavelength ${lambda} metres; speed ${speed} metres per second, period ${period.toFixed(2)} seconds`}>
          <line x1="20" y1="75" x2="305" y2="75" stroke="#CFD8DC" strokeWidth="1" />
          <polyline points={points} fill="none" stroke="#175B77" strokeWidth="2.5" />
          <line x1="160" y1="75" x2="160" y2="35" stroke="#F26B0F" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="162" y="30" fontSize="10" fill="#F26B0F" fontFamily="Arial, sans-serif">amplitude</text>
          <text x="20" y="140" fontSize="10" fill="#5C6B70" fontFamily="Arial, sans-serif">two wavelengths shown (not to scale)</text>
        </svg>
        <div className="visual-readout" role="status" aria-live="polite">
          <p>Wave speed v = fλ = {f} × {lambda} = <strong>{speed} m/s</strong></p>
          <p>Period T = 1/f = <strong>{period.toFixed(2)} s</strong></p>
          <p className="visual-note">Doubling the frequency at fixed speed halves the wavelength. Frequency is set by the source; speed is set by the medium.</p>
        </div>
      </div>
    </section>
  );
}
