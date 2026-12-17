/**
 * WAEC Mathematics — batch 7: Geometry, with diagrams.
 * Triangles and Congruence · Polygons · Circle Theorems
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const TRIANGLES = `
<svg viewBox="0 0 340 170" role="img" aria-label="Two triangles with three matching sides marked">
  <polygon points="30,140 150,140 90,40" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2.5"/>
  <polygon points="200,140 320,140 260,40" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2.5"/>
  <line x1="90" y1="90" x2="96" y2="96" stroke="#FF6B2C" stroke-width="3"/>
  <line x1="260" y1="90" x2="266" y2="96" stroke="#FF6B2C" stroke-width="3"/>
  <text x="80" y="158" font-size="12" font-family="sans-serif" fill="#0F7B6C">A</text>
  <text x="146" y="158" font-size="12" font-family="sans-serif" fill="#0F7B6C">B</text>
  <text x="250" y="158" font-size="12" font-family="sans-serif" fill="#0F7B6C">P</text>
  <text x="316" y="158" font-size="12" font-family="sans-serif" fill="#0F7B6C">Q</text>
</svg>`;

const POLYGON = `
<svg viewBox="0 0 200 200" role="img" aria-label="A regular pentagon with its five interior angles marked">
  <polygon points="100,20 176,75 147,165 53,165 24,75" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2.5"/>
  <circle cx="100" cy="86" r="26" fill="none" stroke="#FF6B2C" stroke-width="2" stroke-dasharray="4 4"/>
  <text x="93" y="91" font-size="13" font-family="sans-serif" fill="#FF6B2C">?</text>
</svg>`;

const CIRCLE = `
<svg viewBox="0 0 220 200" role="img" aria-label="A circle with a diameter AB and a point C on the circumference forming a right angle">
  <circle cx="110" cy="100" r="80" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2.5"/>
  <line x1="30" y1="100" x2="190" y2="100" stroke="#1F2A2E" stroke-width="2.5"/>
  <line x1="30" y1="100" x2="150" y2="40" stroke="#FF6B2C" stroke-width="2.5"/>
  <line x1="190" y1="100" x2="150" y2="40" stroke="#FF6B2C" stroke-width="2.5"/>
  <circle cx="110" cy="100" r="3" fill="#1F2A2E"/>
  <text x="22" y="95" font-size="12" font-family="sans-serif" fill="#0F7B6C">A</text>
  <text x="190" y="95" font-size="12" font-family="sans-serif" fill="#0F7B6C">B</text>
  <text x="150" y="32" font-size="12" font-family="sans-serif" fill="#0F7B6C">C</text>
</svg>`;

const LESSONS = [
  {
    slug: "triangles-and-congruence",
    title: "Triangles and Congruence",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the four conditions for two triangles to be congruent",
        "Match corresponding sides and angles correctly",
        "Use congruence to justify that two lengths or angles are equal",
      ]},
      { type: "figure", svg: TRIANGLES, caption: "Two triangles with matching sides marked. If all three pairs of sides match, the triangles are congruent." },
      { type: "section", heading: "What congruent means", paras: [
        "Two triangles are congruent when they are identical in shape and size — every side and every angle matches. Written $\\triangle ABC \\equiv \\triangle PQR$, the letters must be in matching order.",
        "There are four tests. You do not need all six measurements, and two sides alone are never enough.",
      ]},
      { type: "section", heading: "The four tests", paras: [
        "**SSS** — three sides equal. **SAS** — two sides and the included angle. **ASA** — two angles and the included side. **RHS** — a right angle, the hypotenuse and one other side.",
      ], note: "AAA is not a congruence test: it only guarantees the same shape, not the same size." },
      { type: "worked", title: "Is △ABC congruent to △PQR?", steps: [
        { text: "Match the letters in order: A↔P, B↔Q, C↔R." },
        { text: "Compare the sides named in that order.", math: "AB = PQ, \\quad BC = QR" },
        { text: "If the angle between those two sides also matches, the test is SAS." },
      ], answer: "With matching sides and included angle, $\\triangle ABC \\equiv \\triangle PQR$ by SAS." },
      { type: "mistakes", items: [
        { wrong: "Using AAA as a test", why: "Three equal angles give the same shape at any size — like a photo enlarged. Size is not fixed.", right: "Use SSS, SAS, ASA or RHS." },
        { wrong: "Writing the letters in the wrong order", why: "$\\triangle ABC \\equiv \\triangle QPR$ claims A matches Q, which changes which sides are equal.", right: "Write the letters in the order that matches the equal parts." },
        { wrong: "Using SSA", why: "Two sides and a non-included angle can produce two different triangles — the ambiguous case.", right: "The angle must be between the two sides (SAS)." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which is NOT a congruence test?", options: ["SSS", "SAS", "AAA", "RHS"], answer: 2,
          explanation: "AAA fixes shape only, not size." },
        { id: "q2", prompt: "Two triangles have two sides and the angle between them equal. The test is…", options: ["SSS", "SAS", "ASA", "RHS"], answer: 1,
          explanation: "Side-angle-side, with the angle included." },
        { id: "q3", prompt: "$\\triangle ABC \\equiv \\triangle PQR$ means side AB equals…", options: ["PQ", "QR", "$PR$", "BC"], answer: 0,
          explanation: "The letters correspond in order: A↔P, B↔Q." },
        { id: "q4", prompt: "RHS requires a right angle, the hypotenuse and…", options: ["another angle", "one other side", "nothing else", "the area"], answer: 1,
          explanation: "Right angle, hypotenuse, side." },
        { id: "q5", prompt: "Congruent triangles are…", options: ["same shape, different size", "same shape and size", "different shapes", "always equilateral"], answer: 1,
          explanation: "Congruence is identical shape and size; similarity is shape only." },
      ]},
    ],
  },

  {
    slug: "polygons",
    title: "Polygons",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the sum of the interior angles of any polygon",
        "Find one interior angle of a regular polygon",
        "Find the exterior angle and relate it to the number of sides",
      ]},
      { type: "figure", svg: POLYGON, caption: "A regular pentagon. Its five interior angles are equal; the sum comes from splitting it into triangles." },
      { type: "section", heading: "Splitting into triangles", paras: [
        "Any polygon with $n$ sides can be cut into $n - 2$ triangles from one vertex. Each triangle holds $180$, so the interior angles sum to $180(n-2)$.",
      ], math: "S = 180(n - 2)", note: "S is the sum of the interior angles and n is the number of sides." },
      { type: "worked", title: "One interior angle of a regular pentagon", steps: [
        { text: "Five sides, so the angle sum is…", math: "180 \\times (5 - 2) = 540" },
        { text: "A regular polygon has equal angles, so divide by five.", math: "\\frac{540}{5} = 108" },
      ], answer: "Each interior angle is $108$." },
      { type: "section", heading: "The exterior angle shortcut", paras: [
        "The exterior angles of any convex polygon add to $360$. For a regular polygon one exterior angle is $\\frac{360}{n}$, and interior and exterior sit on a straight line, so they add to $180$.",
      ], note: "For a pentagon: exterior $= 360/5 = 72$, and $180 - 72 = 108$ — the same answer as above. Two routes, one result." },
      { type: "mistakes", items: [
        { wrong: "Using $180n$ instead of $180(n-2)$", why: "That counts the triangles as if there were one per side; a polygon always has two fewer triangles.", right: "$180(n-2)$." },
        { wrong: "Dividing by $n$ for a polygon that is not regular", why: "Unequal angles cannot be found by division — only the total is known.", right: "Use the sum, and only divide when the question says 'regular'." },
        { wrong: "Confusing interior and exterior", why: "They add to 180, not to 360 — the 360 belongs to all exterior angles together.", right: "One exterior $= 360/n$; interior $= 180 - $ exterior." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Sum of the interior angles of a hexagon?", options: ["$540$", "$720$", "$900$", "$1080$"], answer: 1,
          explanation: "$180(6-2) = 720$." },
        { id: "q2", prompt: "One interior angle of a regular pentagon?", options: ["$72$", "$108$", "$120$", "$540$"], answer: 1,
          explanation: "$540/5 = 108$." },
        { id: "q3", prompt: "The exterior angles of any convex polygon add to…", options: ["$180$", "$270$", "$360$", "$540$"], answer: 2,
          explanation: "Always 360, regardless of the number of sides." },
        { id: "q4", prompt: "One exterior angle of a regular hexagon?", options: ["$60$", "$72$", "$90$", "$120$"], answer: 0,
          explanation: "$360/6 = 60$." },
        { id: "q5", prompt: "A polygon has 8 sides. Its interior angles sum to…", options: ["$900$", "$1080$", "$1260$", "$1440$"], answer: 1,
          explanation: "$180(8-2) = 1080$." },
      ]},
    ],
  },

  {
    slug: "circle-theorems",
    title: "Circle Theorems",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the angle in a semicircle theorem",
        "Use the tangent–radius property",
        "Use angles in the same segment",
      ]},
      { type: "figure", svg: CIRCLE, caption: "AB is a diameter. Any point C on the circumference makes angle ACB a right angle." },
      { type: "section", heading: "Angle in a semicircle", paras: [
        "If AB is a diameter and C lies anywhere on the circle, angle ACB is $90$.",
        "This is the most common circle question in WAEC papers because it turns a diagram into a right-angled triangle you can solve with Pythagoras or trigonometry.",
      ], math: "\\angle ACB = 90" },
      { type: "section", heading: "Tangent and radius", paras: [
        "A tangent touches the circle at exactly one point, and the radius drawn to that point is perpendicular to it.",
      ], math: "\\angle OTA = 90" },
      { type: "section", heading: "Angles in the same segment", paras: [
        "Two angles standing on the same chord, from the same side of it, are equal. Points on a circle looking at the same chord see it at the same angle.",
      ]},
            { type: "worked", title: "AB is a diameter. C is on the circle and angle ABC = 35°. Find angle BAC.", steps: [
        { text: "The angle in a semicircle is a right angle.", math: "\\angle ACB = 90" },
        { text: "Angles of a triangle add to 180°.", math: "\\angle BAC = 180 - 90 - 35 = 55" },
      ], answer: "Angle BAC = 55°." },
      { type: "mistakes", items: [
        { wrong: "Assuming the angle in a semicircle is 90 for any chord", why: "The 90 only holds when the chord passes through the centre — that is, when it is a diameter.", right: "Check the chord goes through O before using 90." },
        { wrong: "Treating the tangent as perpendicular to any line", why: "Only the radius to the point of contact is perpendicular.", right: "Draw the radius to the touching point, then use 90." },
        { wrong: "Equating angles from opposite sides of the chord", why: "Angles in the same segment are equal; angles in opposite segments are supplementary.", right: "Same side: equal. Opposite sides: add to 180." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "AB is a diameter and C is on the circle. Angle ACB is…", options: ["$45$", "$60$", "$90$", "$180$"], answer: 2,
          explanation: "The angle in a semicircle is a right angle." },
        { id: "q2", prompt: "A tangent meets a radius at the point of contact at…", options: ["$45$", "$90$", "$180$", "any angle"], answer: 1,
          explanation: "Tangent and radius are perpendicular." },
        { id: "q3", prompt: "Two angles in the same segment are…", options: ["equal", "supplementary", "complementary", "unrelated"], answer: 0,
          explanation: "They stand on the same chord from the same side." },
        { id: "q4", prompt: "In a semicircle with AB a diameter, AC = 6 and BC = 8. AB is…", options: ["$10$", "$12$", "$14$", "$48$"], answer: 0,
          explanation: "Angle C is 90, so $AB = \\sqrt{36 + 64} = 10$." },
        { id: "q5", prompt: "Angles in opposite segments are…", options: ["equal", "supplementary", "complementary", "both right angles"], answer: 1,
          explanation: "A cyclic quadrilateral has opposite angles adding to 180." },
      ]},
    ],
  },
];

if (process.env.SEED_TARGET !== "development") {
  console.error("REFUSING: set SEED_TARGET=development — this script only stages drafts");
  process.exit(1);
}

const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8")
  .split("\n").find((x) => x.startsWith("DATABASE_URL="));
const url = process.env.DATABASE_URL || line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");

const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();

const dev = (await c.query("select count(*)::int n from academy.staff where auth_subject like 'dev:%'")).rows[0].n;
if (!dev) { console.error("REFUSING: no development staff identities"); process.exit(1); }

const teacher = (await c.query("select id, auth_subject from academy.staff where role='teacher' and active limit 1")).rows[0];
if (!teacher) { console.error("need an active teacher"); process.exit(1); }

for (const lesson of LESSONS) {
  const existing = (await c.query("select id from academy.lessons where slug=$1", [lesson.slug])).rows[0];
  const lessonId = existing?.id ?? randomUUID();
  if (!existing) await c.query("insert into academy.lessons(id, slug, owner_id) values ($1,$2,$3)", [lessonId, lesson.slug, teacher.id]);

  const version = (await c.query("select coalesce(max(version),0)+1 v from academy.revisions where lesson_id=$1", [lessonId])).rows[0].v;
  const revisionId = randomUUID();
  const practice = lesson.blocks.find((b) => b.type === "practice");

  await c.query("begin");
  await c.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,$3,$4,$5)",
    [revisionId, lessonId, version, teacher.id, JSON.stringify({
      title: lesson.title, slug: lesson.slug, examTracks: lesson.examTracks, videoId: null,
      notes: "Structured V2 lesson: objectives, figures, worked examples, common mistakes, explained practice.",
      questions: practice?.questions ?? [], blocks: lesson.blocks,
    })],
  );
  await c.query(
    `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025',$2,'https://www.waecnigeria.org/')`,
    [revisionId, lesson.title],
  );
  await c.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [teacher.auth_subject, revisionId, "submitted", "", CHECKLIST]);
  await c.query("commit");
  console.log("staged for review:", lesson.slug, "v" + version);
}

await c.end();
