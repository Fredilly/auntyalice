import { WAEC_ENGLISH, englishAudit } from "./waec-english-syllabus.mjs";
const a = englishAudit();
for (const s of WAEC_ENGLISH) {
  const done = s.items.filter((i) => i.slug && !i.partial).length;
  console.log(`${s.section}: ${done}/${s.items.length}`);
  s.items.filter((i) => !i.slug).forEach((i) => console.log(`   missing: ${i.item}`));
  s.items.filter((i) => i.partial).forEach((i) => console.log(`   partial: ${i.item} (${i.slug})`));
}
console.log(`\nTOTAL ${a.covered.length}/${a.total} full · ${a.partial.length} partial · ${a.missing.length} missing`);
