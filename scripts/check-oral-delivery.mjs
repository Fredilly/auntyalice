/**
 * Validates a teacher's Oral English recording delivery folder against Batch 1 (22 files).
 * Read-only with respect to the app: it NEVER publishes, uploads, marks a lesson approved,
 * or writes into public/. It only reports missing/empty/wrongly-named files and writes a
 * manifest skeleton whose recordedBy / reviewer fields stay blank for named sign-off.
 *
 *   node scripts/check-oral-delivery.mjs <folder> [--out <manifest.json>]
 * Exit code 1 when any of the 22 files is missing or empty (teacher can then fill the gaps).
 */
import { readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { ORAL_FILES } from "./oral-delivery-files.mjs";

const folder = process.argv[2];
if (!folder) { console.error("usage: node scripts/check-oral-delivery.mjs <folder>"); process.exit(2); }
const outIdx = process.argv.indexOf("--out");
const outFile = outIdx > -1 ? process.argv[outIdx + 1] : null;

const entries = readdirSync(folder);
const audio = entries.filter((f) => /\.(wav|m4a|mp3|ogg)$/i.test(f));
const missing = [], empty = [], found = [];
for (const item of ORAL_FILES) {
  if (!entries.includes(item.file)) { missing.push(item.file); continue; }
  const size = statSync(path.join(folder, item.file)).size;
  if (size < 2000) empty.push(item.file);
  else found.push({ ...item, bytes: size });
}
const extra = audio.filter((f) => !ORAL_FILES.some((i) => i.file === f));

const manifest = {
  batch: "oral-batch-1",
  preparedAt: new Date().toISOString(),
  status: missing.length || empty.length ? "INCOMPLETE_DELIVERY" : "DELIVERED_PENDING_NAMED_REVIEW",
  recording: { recordedBy: null, recordedOn: null, consentToUseVoice: null },
  review: { reviewer: null, reviewedOn: null, decision: "PENDING" }, // named teacher only; never auto-filled
  files: ORAL_FILES.map((i) => ({ ...i, delivered: found.some((f) => f.file === i.file), bytes: found.find((f) => f.file === i.file)?.bytes ?? 0 })),
};
console.log(JSON.stringify({ folder, expected: ORAL_FILES.length, found: found.length, missing, empty, extra }, null, 2));
if (outFile) writeFileSync(outFile, JSON.stringify(manifest, null, 2) + "\n");
process.exitCode = missing.length || empty.length ? 1 : 0;
