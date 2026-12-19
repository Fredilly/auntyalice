import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");

test("seven reusable physics/chemistry labs exist and are wired as lazy chunks", () => {
  const files = ["circuit-explorer", "motion-graph-explorer", "light-ray-explorer", "wave-explorer", "atom-explorer", "bond-explorer", "equation-balancer-explorer"];
  const lesson = read("app/components/lesson-experience.tsx");
  for (const f of files) {
    assert.ok(existsSync(`app/components/${f}.tsx`), `${f}.tsx missing`);
    const src = read(`app/components/${f}.tsx`);
    if (src.includes("<svg")) assert.match(src, /role="img"/, `${f} must label its SVG for screen readers`);
    assert.match(src, /aria-label/, `${f} needs an aria-label`);
    assert.match(src, /data-interactive-ready="true"/, `${f} must mark its lab`);
    assert.match(src, /import "\.\/visual-lab\.css"/, `${f} must import its own CSS`);
  }
  const wired = [
    ["physics-motion", "MotionGraphExplorer"], ["physics-waves", "WaveExplorer"], ["physics-light", "LightRayExplorer"],
    ["physics-current", "CircuitExplorer"], ["chemistry-atomic", "AtomExplorer"], ["chemistry-bonding", "BondExplorer"],
    ["chemistry-equations", "EquationBalancerExplorer"],
  ];
  for (const [slug, name] of wired) {
    assert.match(lesson, new RegExp(`const ${name} = lazy\\(\\(\\) => import\\("\\./`), `${name} not lazy`);
    assert.match(lesson, new RegExp(`"${slug}": \\{ heading: "[^"]+", Visual: ${name} \\}`), `${slug} not wired`);
  }
});

test("academic audit covers all 143 mapped lessons with no incomplete lesson or answer-key defect", () => {
  const audit = JSON.parse(read("reports/academic-audit.json"));
  const total = Object.values(audit.summary).reduce((n, s) => n + s.total, 0);
  assert.equal(total, 143);
  assert.equal(audit.rows.length, 143);
  assert.equal(audit.rows.filter((r) => r.status === "incomplete").length, 0);
  assert.equal(audit.rows.filter((r) => r.status === "ready-for-teacher-review").length + audit.rows.filter((r) => r.status === "requires-corrections").length, 143);
  for (const bad of ["answer-key", "options", "explanation", "math-syntax", "practice-count", "worked"]) {
    assert.equal(audit.flagTotals[bad] ?? 0, 0, `unexpected ${bad} flags`);
  }
});
