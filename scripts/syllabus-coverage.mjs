/**
 * Syllabus coverage tracker for WAEC Mathematics.
 *
 * Topics are chosen from this list, not picked arbitrarily: the next batch is always the
 * top of the "missing" column. Run it before starting a curriculum batch.
 *
 *   node scripts/syllabus-coverage.mjs            # against DATABASE_URL
 *   node scripts/syllabus-coverage.mjs --staged   # include drafts awaiting review
 */
import { readFileSync } from "node:fs";
import pg from "pg";

/** The syllabus areas we intend to cover, in teaching order. */
export const SYLLABUS = [
  { area: "Number", topic: "Number bases", slug: "number-bases" },
  { area: "Number", topic: "Modular arithmetic", slug: "modular-arithmetic" },
  { area: "Number", topic: "Logical reasoning", slug: "logical-reasoning" },
  { area: "Number", topic: "Matrices and determinants", slug: "matrices-and-determinants" },
  { area: "Number", topic: "Indices and standard form", slug: "laws-of-indices" },
  { area: "Number", topic: "Fractions, decimals and percentages", slug: "percentages-and-profit" },
  { area: "Number", topic: "Profit, loss and discount", slug: "percentages-and-profit" },
  { area: "Number", topic: "Simple interest", slug: "simple-interest" },
  { area: "Number", topic: "Compound interest and depreciation", slug: "compound-interest" },
  { area: "Number", topic: "Ratio and proportion", slug: "ratio-and-proportion" },
  { area: "Number", topic: "Approximation and rounding", slug: "approximation-and-rounding" },
  { area: "Number", topic: "Logarithms and antilogarithms", slug: "logarithms" },
  { area: "Number", topic: "Surds and rationalisation", slug: "surds" },

  { area: "Algebra", topic: "Algebraic expressions and factorisation", slug: "algebraic-expressions" },
  { area: "Algebra", topic: "Algebraic fractions", slug: "algebraic-fractions" },
  { area: "Algebra", topic: "Variation (direct, inverse, joint)", slug: "variation" },
  { area: "Algebra", topic: "Simultaneous equations", slug: "simultaneous-equations" },
  { area: "Algebra", topic: "Quadratic equations", slug: "quadratic-equations" },
  { area: "Algebra", topic: "Change of subject", slug: "change-of-subject" },
  { area: "Algebra", topic: "Sequences and series", slug: "sequences-and-series" },
  { area: "Algebra", topic: "Linear inequalities", slug: "linear-inequalities" },
  { area: "Algebra", topic: "Functions and relations", slug: "functions-and-relations" },
  { area: "Algebra", topic: "Differentiation", slug: "differentiation" },
  { area: "Algebra", topic: "Integration", slug: "integration" },

  { area: "Geometry", topic: "Angles and parallel lines", slug: "angles-and-parallel-lines" },
  { area: "Geometry", topic: "Triangles and congruence", slug: "triangles-and-congruence" },
  { area: "Geometry", topic: "Polygons", slug: "polygons" },
  { area: "Geometry", topic: "Circle theorems", slug: "circle-theorems" },
  { area: "Geometry", topic: "Similar triangles", slug: "similar-triangles" },
  { area: "Geometry", topic: "Vectors in a plane", slug: "vectors" },
  { area: "Geometry", topic: "Transformations", slug: "transformations" },
  { area: "Geometry", topic: "Mensuration: area and volume", slug: "mensuration" },
  { area: "Geometry", topic: "Bearings", slug: "bearings" },
  { area: "Geometry", topic: "Constructions and loci", slug: "constructions-and-loci" },
  { area: "Geometry", topic: "Integers and rational numbers", slug: "integers-and-rational-numbers" },
  { area: "Geometry", topic: "Angles of elevation and depression", slug: "angles-of-elevation-and-depression" },
  { area: "Geometry", topic: "Trigonometry 0 to 360 and graphs", slug: "trigonometry-0-to-360" },
  { area: "Geometry", topic: "Frequency distributions and histograms", slug: "frequency-distributions-and-histograms" },
  { area: "Geometry", topic: "Coordinate geometry of straight lines", slug: "coordinate-geometry" },

  { area: "Trigonometry", topic: "Right-angled triangles (SOHCAHTOA)", slug: "trigonometry-sohcahtoa" },
  { area: "Trigonometry", topic: "Sine and cosine rules", slug: "sine-and-cosine-rules" },

  { area: "Statistics", topic: "Mean, median and mode", slug: "mean-median-mode" },
  { area: "Statistics", topic: "Cumulative frequency and ogive", slug: "cumulative-frequency" },
  { area: "Statistics", topic: "Pie charts and bar charts", slug: "pie-charts" },
  { area: "Statistics", topic: "Measures of dispersion", slug: "measures-of-dispersion" },
  { area: "Probability", topic: "Simple probability", slug: "probability" },
  { area: "Probability", topic: "Combined probability", slug: "combined-probability" },
  { area: "Number", topic: "Fractions and decimals", slug: "fractions-and-decimals" },
  { area: "Number", topic: "Hire purchase", slug: "hire-purchase" },
  { area: "Algebra", topic: "Binary operations", slug: "binary-operations" },
  { area: "Geometry", topic: "Volume and surface area", slug: "volume-and-surface-area" },
  { area: "Sets", topic: "Sets and Venn diagrams", slug: "sets-and-venn-diagrams" },
];

const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8")
  .split("\n").find((x) => x.startsWith("DATABASE_URL="));
const url = process.env.DATABASE_URL || line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");

const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();

const published = new Set((await c.query("select slug from academy.public_lessons")).rows.map((r) => r.slug));
const includeStaged = process.argv.includes("--staged");
const staged = new Set();
if (includeStaged) {
  const rows = (await c.query(`
    select distinct l.slug
    from academy.revisions r
    join academy.lessons l on l.id = r.lesson_id
    where r.id not in (select published_revision_id from academy.lessons where published_revision_id is not null)
  `)).rows;
  for (const r of rows) staged.add(r.slug);
}

const covered = [];
const missing = [];
for (const item of SYLLABUS) {
  const has = item.slug && (published.has(item.slug) || staged.has(item.slug));
  (has ? covered : missing).push(item);
}

const byArea = {};
for (const item of SYLLABUS) {
  byArea[item.area] ??= { covered: 0, total: 0 };
  byArea[item.area].total++;
  if (item.slug && (published.has(item.slug) || staged.has(item.slug))) byArea[item.area].covered++;
}

console.log(`covered ${covered.length}/${SYLLABUS.length} syllabus items` +
  (includeStaged ? " (including staged)" : " (published only)"));

for (const [area, s] of Object.entries(byArea)) {
  const bar = "#".repeat(s.covered) + ".".repeat(s.total - s.covered);
  console.log(`  ${area.padEnd(14)} ${String(s.covered).padStart(2)}/${s.total}  ${bar}`);
}

console.log("\nnext batch (top of the missing list):");
for (const item of missing.slice(0, 6)) console.log(`  - ${item.area}: ${item.topic}`);

// machine-readable for CI or a dashboard later
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ covered: covered.length, total: SYLLABUS.length, byArea, missing: missing.map((m) => m.topic) }));
}

await c.end();
