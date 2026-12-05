import pg from "pg";
import { coverageFor, MAPS } from "./curriculum-maps.mjs";
const url = process.env.DATABASE_URL;
const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();
const r = await c.query("select slug from academy.public_lessons order by slug");
const slugs = r.rows.map((x) => x.slug);
const out = { english: [], biology: [], mathematics: [] };
for (const s of Object.keys(out)) out[s] = slugs.filter((x) => x.startsWith(s.slice(0, 3) === "eng" ? "english" : s === "biology" ? "biology" : ""));
for (const [subject, list] of [["english", slugs.filter((s) => /^english-|comprehension|summary|vocabulary/.test(s))], ["biology", slugs.filter((s) => s.startsWith("biology"))]]) {
  const cov = coverageFor(subject, list);
  console.log(`${subject}: mapped ${cov.mapped} · implemented ${cov.implemented} · gaps ${cov.gaps.length}`);
  cov.gaps.forEach((g) => console.log(`   gap: ${g.id} — ${g.topic}`));
}
await c.end();
