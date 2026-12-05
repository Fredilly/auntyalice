/**
 * Refresh app/lib/preview-library.mjs from the development database.
 *
 * The preview library is what lets a lesson be rendered and measured — at 320, 360 and 390 — before
 * anyone approves it. It is a development snapshot, labelled as such in the file and in the UI;
 * it is never a claim of review or publication.
 *
 *   node scripts/preview-sync.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8")
  .split("\n").find((x) => x.startsWith("DATABASE_URL="));
const url = process.env.DATABASE_URL || line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");

const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();

const rows = (await c.query(`
  select l.slug, rev.content
  from academy.lessons l
  join lateral (select * from academy.revisions where lesson_id = l.id order by version desc limit 1) rev on true
  order by l.slug
`)).rows;
await c.end();

// A lesson row with no blocks and no questions is a stub, not a lesson. It cannot be rendered,
// so shipping it to the preview library only creates a page that fails every gate.
const real = rows.filter((r) => (r.content?.blocks?.length ?? 0) > 0 || (r.content?.questions?.length ?? 0) > 0);
const empty = rows.filter((r) => !real.includes(r)).map((r) => r.slug);
if (empty.length) console.log(`skipped empty stubs: ${empty.join(", ")}`);
const entries = real.map((r) => ({ slug: r.slug, content: r.content }));
const out = `// Public development samples only; not academic approval. Snapshot of development public view.
// Regenerate with: node scripts/preview-sync.mjs
export const previewLessons = ${JSON.stringify(entries)};
`;
writeFileSync("app/lib/preview-library.mjs", out);
console.log(`preview library: ${entries.length} lessons, ${(out.length / 1024).toFixed(0)} KB`);
