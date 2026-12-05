import { audit, WAEC_MATHS } from "./waec-maths-syllabus.mjs";
const a = audit();
for (const s of WAEC_MATHS) {
  const items = s.items;
  const done = items.filter((i) => i.slug && !i.partial).length;
  console.log(`${s.section}: ${done}/${items.length}`);
  items.filter((i) => !i.slug).forEach((i) => console.log(`   missing: ${i.item}`));
  items.filter((i) => i.partial).forEach((i) => console.log(`   partial: ${i.item} (${i.slug})`));
}
console.log(`\nTOTAL ${a.covered.length}/${a.total} fully covered · ${a.partial.length} partial · ${a.missing.length} missing`);
