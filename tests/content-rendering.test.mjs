import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

/**
 * Guard against the failure this test was written for: lesson content used
 * \sqrt, \text, \quad and \Delta while the MathML renderer silently printed the
 * command names as letters. Nothing failed, because "does it render" was never
 * asserted — only "does the page return 200".
 */

const math = readFileSync("app/components/math.tsx", "utf8");

// symbols are declared several to a line, so match anywhere rather than line-anchored
const symbolNames = new Set(
  // symbol values are either unicode escapes or plain words (sin, cos, tan)
  [...math.matchAll(/([A-Za-z%]+):\s*"(?:\\u|[a-z]+")/g)].map((m) => m[1]),
);
const structural = new Set(
  [...(math.match(/const STRUCTURAL = new Set\(\[([^\]]+)\]\)/)?.[1] ?? "").matchAll(/"([a-zA-Z]+)"/g)]
    .map((m) => m[1]),
);

const CONTENT_FILES = [
  "app/lib/lesson-v2-content.mjs",
  "scripts/seed-waec-maths-batch2.mjs",
  "scripts/seed-waec-maths-batch3.mjs",
  "scripts/seed-waec-maths-batch4.mjs",
  "scripts/seed-waec-maths-batch5.mjs",
  "scripts/seed-waec-maths-batch6.mjs",
  "scripts/seed-waec-maths-batch7.mjs",
  "scripts/seed-waec-maths-batch8.mjs",
  "scripts/seed-waec-maths-batch9.mjs",
];

/** Every \\command used anywhere in authored lesson content. */
function commandsUsed(file) {
  const source = readFileSync(file, "utf8");
  const used = new Set();
  // content is written in JS strings, so TeX arrives as "\\times" (two backslashes)
  for (const match of source.matchAll(/\\\\([a-zA-Z]+)/g)) used.add(match[1]);
  return used;
}

test("every TeX command in lesson content is supported by the renderer", () => {
  const unsupported = [];
  for (const file of CONTENT_FILES) {
    for (const command of commandsUsed(file)) {
      if (!symbolNames.has(command) && !structural.has(command)) {
        unsupported.push(`${file}: \\${command}`);
      }
    }
  }
  assert.deepEqual(unsupported, [], `renderer cannot draw: ${unsupported.join(", ")}`);
});

test("the renderer supports the commands the syllabus needs", () => {
  for (const required of ["sqrt", "frac", "text"]) {
    assert.ok(math.includes(`"${required}"`), `missing structural: ${required}`);
  }
  for (const symbol of ["times", "div", "pm", "Delta", "leq"]) {
    assert.match(math, new RegExp(`\\b${symbol}:`), `missing symbol: ${symbol}`);
  }
});

test("seeded lessons stage for review instead of approving themselves", () => {
  const seed = readFileSync("scripts/seed-waec-maths-batch2.mjs", "utf8");
  // the original auto-approved using a reviewer's identity and could target production
  assert.equal(/"approved",\s*"published"/.test(seed), false);
  assert.match(seed, /SEED_TARGET/);
  assert.match(seed, /REFUSING: set SEED_TARGET=development/);
  assert.match(seed, /submitted/);
  assert.match(seed, /dev:%/);
});

test("the production publisher covers every published lesson", () => {
  const publish = readFileSync("scripts/publish-production-content.mjs", "utf8");
  // The candidate list is derived from the five WAEC maps, not a hand-maintained slug list.
  for (const marker of ["WAEC_MATHS", "WAEC_ENGLISH", "WAEC_BIOLOGY", "WAEC_PHYSICS", "WAEC_CHEMISTRY"]) {
    assert.match(publish, new RegExp(`import \\{ ${marker} \\}`), `publisher omits ${marker}`);
  }
  assert.match(publish, /item\.slug/);
});
