import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");

test("every priority subject has one reusable, scientifically stated interactive lab", () => {
  const punnett = read("app/components/punnett-explorer.tsx");
  assert.match(punnett, /function phenotype\(genotype: string\)/);
  assert.match(punnett, /includes\("A"\) \? "dominant" : "recessive"/);
  assert.match(punnett, /A 3 : 1 phenotype ratio/);

  const lever = read("app/components/lever-explorer.tsx");
  assert.match(lever, /const loadMoment = load \* loadArm;/);
  assert.match(lever, /const effort = loadMoment \/ effortArm;/);
  assert.match(lever, /load × load arm = effort × effort arm/);

  const ph = read("app/components/ph-explorer.tsx");
  assert.match(ph, /function concentration\(pH: number\)/);
  assert.match(ph, /Math\.pow\(10, exponent \+ pH\)/);
  assert.match(ph, /pH = −log₁₀\[H⁺\]/);
  assert.match(ph, /\{ pH: 7, label: "Pure water" \}/);

  const circle = read("app/components/unit-circle-explorer.tsx");
  assert.match(circle, /const tangentUndefined = angle % 180 === 90;/);
  assert.match(circle, /\(cos θ, sin θ\)/);
  assert.match(circle, /tan === null \? "undefined" : fmt\(tan\)/);
});

test("interactive labs are lazy chunks, not part of the common lesson bundle", () => {
  const lesson = read("app/components/lesson-experience.tsx");
  for (const name of ["PunnettExplorer", "LeverExplorer", "PhExplorer", "UnitCircleExplorer"]) {
    assert.match(lesson, new RegExp(`const ${name} = lazy\\(\\(\\) => import\\(\"\\./`), `${name} is not a lazy import`);
    assert.doesNotMatch(lesson, new RegExp(`^import ${name} from`, "m"), `${name} is still statically imported`);
  }
  assert.match(lesson, /<Suspense fallback=\{loadingLab\(\)\}>/);
  assert.doesNotMatch(lesson, /from "next\/dynamic"/);
  // Existing explorers keep a server-rendered fallback that the mobile accessibility gate checks.
  assert.match(lesson, /^import CellExplorer from "\.\/cell-explorer";/m);
  assert.match(lesson, /^import IndicesExplorer from "\.\/indices-explorer";/m);
});

test("labs are attached to the section that teaches the idea, on four mapped lessons", () => {
  const lesson = read("app/components/lesson-experience.tsx");
  const pairs = [
    ["biology-genetics", "Monohybrid crosses", "PunnettExplorer"],
    ["physics-moments", "Principle of moments", "LeverExplorer"],
    ["chemistry-acids", "Strength, concentration and pH", "PhExplorer"],
    ["trigonometry-0-to-360", "The unit circle explains every sign and every graph", "UnitCircleExplorer"],
  ];
  for (const [slug, heading, component] of pairs) {
    assert.ok(lesson.includes(`"${slug}": { heading: "${heading}", Visual: ${component} }`), `missing wiring for ${slug}`);
  }
  assert.match(lesson, /const Visual = mapped && block\.heading === mapped\.heading \? mapped\.Visual : null;/);
});

test("visual audit covers all 143 mapped slugs and writes its report", () => {
  const script = read("scripts/audit-visuals.mjs");
  for (const marker of ["WAEC_MATHS", "WAEC_ENGLISH", "WAEC_BIOLOGY", "WAEC_PHYSICS", "WAEC_CHEMISTRY"]) {
    assert.match(script, new RegExp(`import \\{ ${marker} \\}`));
  }
  assert.ok(existsSync("reports/visual-audit.md"), "run node scripts/audit-visuals.mjs to regenerate the report");
  const report = read("reports/visual-audit.md");
  assert.match(report, /143 mapped WAEC lessons/);
  for (const subject of ["Mathematics", "English", "Biology", "Physics", "Chemistry"]) assert.ok(report.includes(subject), subject);
});
