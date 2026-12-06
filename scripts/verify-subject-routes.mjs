#!/usr/bin/env node
/**
 * Walks every examination and subject the Academy advertises and checks the real response.
 *
 * The catalogue test proves slugs agree with themselves; this proves the server answers. A card
 * can still point at a page that 500s or renders the recovery page, which is exactly what the
 * owner hit.
 *
 *   BASE=http://127.0.0.1:3000 node scripts/verify-subject-routes.mjs
 */
import { readFileSync } from "node:fs";
import { slugify } from "../app/lib/subject-aliases.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:3000";
const src = readFileSync("app/lib/catalog.ts", "utf8");
const exams = [...src.matchAll(/slug:"([a-z-]+)",name:"([^"]+)",[^\[]*subjects:\[([^\]]+)\]/g)].map((m) => ({
  slug: m[1],
  subjects: m[3].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean),
}));

if (exams.length === 0) {
  console.error("FAIL: no exams parsed from the catalogue — this check would pass vacuously");
  process.exit(1);
}

const problems = [];
let checked = 0;

for (const exam of exams) {
  const examUrl = `${BASE}/learn/${exam.slug}`;
  const examRes = await fetch(examUrl);
  checked += 1;
  if (examRes.status !== 200) problems.push(`${examUrl} → ${examRes.status}`);

  for (const subject of exam.subjects) {
    const url = `${BASE}/learn/${exam.slug}/${slugify(subject)}`;
    const res = await fetch(url);
    const html = res.status === 200 ? await res.text() : "";
    checked += 1;
    if (res.status !== 200) { problems.push(`${url} → ${res.status}`); continue; }
    // Next can stream a 200 before the not-found boundary renders, so check the marker rather
    // than the phrase — the phrase also appears inside prefetched payloads.
    if (/data-not-found="true"/.test(html.slice(0, 20000))) problems.push(`${url} → 200 but rendered the recovery page`);
    if (!new RegExp(subject.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(html)) {
      problems.push(`${url} → 200 but does not mention "${subject}"`);
    }
  }
}

// The short ids used across lessons and CBT must also answer, not merely resolve.
for (const alias of ["english", "maths"]) {
  const url = `${BASE}/learn/waec/${alias}`;
  const res = await fetch(url);
  checked += 1;
  if (res.status !== 200) problems.push(`${url} → ${res.status}`);
}

console.log(`${checked} routes checked`);
if (problems.length) {
  console.error(`SUBJECT ROUTES FAILED (${problems.length})\n${problems.join("\n")}`);
  process.exit(1);
}
console.log("SUBJECT ROUTES PASSED");
