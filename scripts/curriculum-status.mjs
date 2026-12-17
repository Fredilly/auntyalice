/**
 * Whole-curriculum status: every subject measured against its WAEC syllabus map.
 *
 * The invariant this script exists to protect: a subject is never reported "complete"
 * against a hand-made list of its own topics. Every count comes from the official-
 * structure map in scripts/waec-<subject>-syllabus.mjs.
 *
 *   node scripts/curriculum-status.mjs        # human table, exit 1 if a map references a missing lesson
 *   node scripts/curriculum-status.mjs --json # machine-readable
 */
import { readFileSync, readdirSync } from "node:fs";
import { WAEC_MATHS } from "./waec-maths-syllabus.mjs";
import { WAEC_ENGLISH } from "./waec-english-syllabus.mjs";
import { WAEC_BIOLOGY } from "./waec-biology-syllabus.mjs";
import { WAEC_PHYSICS } from "./waec-physics-syllabus.mjs";
import { WAEC_CHEMISTRY } from "./waec-chemistry-syllabus.mjs";

const MAPS = [
  { id: "mathematics", name: "Mathematics", sections: WAEC_MATHS },
  { id: "english", name: "English Language", sections: WAEC_ENGLISH },
  { id: "biology", name: "Biology", sections: WAEC_BIOLOGY },
  { id: "physics", name: "Physics", sections: WAEC_PHYSICS },
  { id: "chemistry", name: "Chemistry", sections: WAEC_CHEMISTRY },
];

// Every lesson slug that exists in authored content (seed batch scripts + original module).
const authored = new Set();
for (const f of ["app/lib/lesson-v2-content.mjs", ...readdirSync("scripts").filter((x) => /^seed-waec-.*\.mjs$/.test(x)).map((x) => `scripts/${x}`)]) {
  for (const m of readFileSync(f, "utf8").matchAll(/^\s*slug:\s*"([a-z0-9-]+)"/gm)) authored.add(m[1]);
}

const json = process.argv.includes("--json");
const rows = [];
const broken = [];

for (const subject of MAPS) {
  const items = subject.sections.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })));
  const written = items.filter((i) => i.slug);
  const partial = items.filter((i) => i.slug && i.partial);
  const missing = items.filter((i) => !i.slug);
  for (const i of written) if (!authored.has(i.slug)) broken.push(`${subject.id}: "${i.item}" → slug "${i.slug}" has no lesson`);
  rows.push({
    id: subject.id, name: subject.name, total: items.length,
    written: written.length, partial: partial.length, missing: missing.length,
    percent: Math.round((written.length / items.length) * 100),
    gaps: missing.map((i) => `${i.section}: ${i.item}`),
  });
}

if (broken.length) {
  console.error("MAP REFERENCES A LESSON THAT DOES NOT EXIST:\n  " + broken.join("\n  "));
  process.exit(1);
}

if (json) {
  console.log(JSON.stringify(rows, null, 2));
} else {
  console.log("Subject            Written   Partial   Missing   %");
  console.log("---------------    -------   -------   -------   ---");
  for (const r of rows) {
    console.log(`${r.name.padEnd(18)} ${String(r.written + "/" + r.total).padEnd(9)} ${String(r.partial).padEnd(9)} ${String(r.missing).padEnd(9)} ${r.percent}%`);
  }
  console.log("\nWritten = a lesson exists for the objective. Completion also requires teacher sign-off on the map and publication.");
  console.log("\nGaps by subject:");
  for (const r of rows) for (const g of r.gaps) console.log(`  [${r.id}] ${g}`);
}
