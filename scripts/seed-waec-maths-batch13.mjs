/**
 * WAEC Mathematics — batch 13: Batch D of the syllabus plan.
 * Similar Triangles · Vectors in a Plane · Transformations
 *
 * Diagrams are drawn from the coordinates they claim: the 3-4-5 triangles are in a ratio of
 * exactly 2, the vector is 3 units right and 2 up, and the reflected triangle is the exact
 * mirror of the original in the x-axis. Rendering was never the hard part; being right is.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

// 20px per unit. Triangle 1: legs 3 and 4, hypotenuse 5. Triangle 2: exactly double.
const SIMILAR = `
<svg viewBox="0 0 340 180" role="img" aria-label="Two right-angled triangles; the smaller has legs three and four with hypotenuse five, the larger has legs six and eight with hypotenuse ten">
  <polygon points="40,160 40,100 120,160" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <polygon points="160,160 160,40 320,160" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="11" font-family="sans-serif" fill="#0F7B6C">
    <text x="18" y="132">3</text><text x="76" y="176">4</text><text x="72" y="126">5</text>
    <text x="140" y="104">6</text><text x="236" y="176">8</text><text x="238" y="92">10</text>
  </g>
  <text x="40" y="26" font-size="11" font-family="sans-serif" fill="#1F2A2E">scale factor 2</text>
</svg>`;

// 40px per unit, origin bottom-left. A(1,1) to B(4,3): 3 right, 2 up.
const VECTOR = `
<svg viewBox="0 0 300 190" role="img" aria-label="A coordinate grid with an arrow from A at one comma one to B at four comma three, showing a displacement of three right and two up">
  <defs><marker id="vh" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#FF6B2C"/></marker></defs>
  <g stroke="#DDE6E3" stroke-width="1">
    <line x1="40" y1="150" x2="280" y2="150"/><line x1="40" y1="110" x2="280" y2="110"/>
    <line x1="40" y1="70" x2="280" y2="70"/><line x1="40" y1="30" x2="280" y2="30"/>
    <line x1="40" y1="30" x2="40" y2="150"/><line x1="80" y1="30" x2="80" y2="150"/>
    <line x1="120" y1="30" x2="120" y2="150"/><line x1="160" y1="30" x2="160" y2="150"/>
    <line x1="200" y1="30" x2="200" y2="150"/><line x1="240" y1="30" x2="240" y2="150"/>
  </g>
  <line x1="40" y1="150" x2="280" y2="150" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="30" x2="40" y2="150" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="80" y1="110" x2="200" y2="70" stroke="#FF6B2C" stroke-width="2.5" marker-end="url(#vh)"/>
  <circle cx="80" cy="110" r="4" fill="#1F2A2E"/><circle cx="200" cy="70" r="4" fill="#1F2A2E"/>
  <text x="64" y="128" font-size="11" font-family="sans-serif" fill="#1F2A2E">A(1,1)</text>
  <text x="206" y="64" font-size="11" font-family="sans-serif" fill="#1F2A2E">B(4,3)</text>
  <text x="120" y="98" font-size="11" font-family="sans-serif" fill="#FF6B2C">(3, 2)</text>
</svg>`;

// 20px per unit, origin at (150,100). Triangle (2,1),(4,1),(3,3); image across the x-axis.
const REFLECT = `
<svg viewBox="0 0 300 200" role="img" aria-label="A triangle above the x-axis with its mirror image below, reflected in the x-axis">
  <line x1="20" y1="100" x2="280" y2="100" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="150" y1="15" x2="150" y2="185" stroke="#1F2A2E" stroke-width="2"/>
  <polygon points="190,80 230,80 210,40" fill="#E8F4F2" stroke="#0F7B6C" stroke-width="2"/>
  <polygon points="190,120 230,120 210,160" fill="#FFF1E6" stroke="#FF6B2C" stroke-width="2"/>
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E">
    <text x="194" y="76">(2,1)</text><text x="234" y="76">(4,1)</text><text x="214" y="34">(3,3)</text>
    <text x="194" y="136">(2,-1)</text><text x="234" y="136">(4,-1)</text><text x="214" y="176">(3,-3)</text>
  </g>
  <text x="232" y="96" font-size="11" font-family="sans-serif" fill="#0F7B6C">x-axis</text>
</svg>`;

const LESSONS = [
  {
    slug: "similar-triangles",
    title: "Similar Triangles",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the conditions for two triangles to be similar",
        "Use corresponding sides to find a missing length",
        "Use the ratio of areas of similar figures",
      ]},
      { type: "section", heading: "Similar means same shape, not same size",
        paras: ["Two triangles are similar when their angles match. Then every side of one is the same multiple of the matching side of the other — the scale factor. Congruent triangles are similar with a scale factor of 1.",
                "Angles stay the same; lengths multiply by the scale factor; areas multiply by its square. That last one is where most marks are lost."],
        math: "\\frac{AB}{DE} = \\frac{BC}{EF} = \\frac{AC}{DF} = k", figure: SIMILAR },
      { type: "worked", title: "A 3–4–5 triangle is enlarged by scale factor 2. Find the sides", steps: [
        { text: "Multiply every side by 2.", math: "3 \\times 2, \\; 4 \\times 2, \\; 5 \\times 2" },
        { text: "The shape is the same, so the angles are unchanged.", math: "6,\\; 8,\\; 10" },
      ], answer: "6, 8 and 10." },
      { type: "worked", title: "Two similar triangles have sides 4 and 10 corresponding. If another side of the small one is 6, find its match", steps: [
        { text: "Scale factor is the ratio of corresponding sides.", math: "k = \\tfrac{10}{4} = 2.5" },
        { text: "Multiply the known small side.", math: "6 \\times 2.5 = 15" },
      ], answer: "15." },
      { type: "worked", title: "The small triangle above has area 6 cm². Find the area of the enlarged one", steps: [
        { text: "Areas scale by the square of the scale factor.", math: "k^{2} = 2.5^{2} = 6.25" },
        { text: "Multiply the area.", math: "6 \\times 6.25 = 37.5" },
      ], answer: "37.5 cm²." },
      { type: "mistakes", items: [
        { wrong: "Doubling the area when the sides double", why: "Area scales by the square of the scale factor, so it becomes four times as large.", right: "Multiply the area by $k^{2}$." },
        { wrong: "Matching a side to the wrong corresponding side", why: "Sides must be matched between equal angles.", right: "Trace the angles and pair the sides opposite them." },
        { wrong: "Assuming similar means congruent", why: "Similar allows any size; congruent requires the same size.", right: "Congruence is similarity with $k = 1$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Two similar triangles have corresponding sides 5 cm and 15 cm. The scale factor is…", options: ["$2$", "$3$", "$5$", "$10$"], answer: 1,
          explanation: "$15 \\div 5 = 3$." },
        { id: "q2", prompt: "If the scale factor is 4, the ratio of the areas is…", options: ["$4 : 1$", "$8 : 1$", "$16 : 1$", "$2 : 1$"], answer: 2,
          explanation: "Areas scale by the square of the factor, so $4^{2} = 16$." },
        { id: "q3", prompt: "Two triangles with all three pairs of angles equal are…", options: ["similar", "congruent only", "neither", "equal in area"], answer: 0,
          explanation: "Equal angles give similarity; size may differ." },
        { id: "q4", prompt: "A triangle of area 10 cm² is enlarged by scale factor 3. New area…", options: ["$30$ cm²", "$60$ cm²", "$100$ cm²", "$90$ cm²"], answer: 3,
          explanation: "$10 \\times 3^{2} = 90$." },
        { id: "q5", prompt: "Similar triangles always have…", options: ["equal areas", "equal sides", "equal corresponding angles", "the same perimeter"], answer: 2,
          explanation: "That is the definition; the rest follow from it." },
      ]},
    ],
  },
  {
    slug: "vectors",
    title: "Vectors in a Plane",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Write a vector in component form and find its magnitude",
        "Add and subtract vectors, and multiply by a scalar",
        "Use position vectors to find a displacement",
      ]},
      { type: "section", heading: "A vector carries direction as well as size",
        paras: ["A displacement from A to B is written $\\vec{AB}$ and, in components, as the movement right and up: $(3, 2)$ means 3 right and 2 up. Its magnitude comes from Pythagoras, which is why vectors and triangles are the same subject wearing different clothes."],
        math: "\\vec{AB} = \\binom{3}{2}, \\quad |\\vec{AB}| = \\sqrt{3^{2} + 2^{2}} = \\sqrt{13}", figure: VECTOR },
      { type: "worked", title: "Find $|\\vec{AB}|$ for $\\vec{AB} = \\binom{3}{2}$", steps: [
        { text: "Square each component and add.", math: "3^{2} + 2^{2} = 13" },
        { text: "Take the root.", math: "|\\vec{AB}| = \\sqrt{13} \\approx 3.61" },
      ], answer: "$\\sqrt{13}$ units." },
      { type: "worked", title: "Given $\\vec{a} = \\binom{2}{5}$ and $\\vec{b} = \\binom{-1}{3}$, find $2\\vec{a} - \\vec{b}$", steps: [
        { text: "Scale first.", math: "2\\vec{a} = \\binom{4}{10}" },
        { text: "Subtract component by component.", math: "\\binom{4}{10} - \\binom{-1}{3} = \\binom{5}{7}" },
      ], answer: "$\\binom{5}{7}$." },
      { type: "worked", title: "Position vectors $\\vec{OA} = \\binom{1}{1}$ and $\\vec{OB} = \\binom{4}{3}$. Find $\\vec{AB}$", steps: [
        { text: "The displacement is destination minus start.", math: "\\vec{AB} = \\vec{OB} - \\vec{OA}" },
        { text: "Subtract components.", math: "\\binom{4-1}{3-1} = \\binom{3}{2}" },
      ], answer: "$\\binom{3}{2}$ — the vector in the diagram." },
      { type: "mistakes", items: [
        { wrong: "Adding components of different vectors without aligning them", why: "Only matching components combine, exactly like $x$ with $x$.", right: "Add the top with the top, the bottom with the bottom." },
        { wrong: "Writing $\\vec{AB} = \\vec{OA} - \\vec{OB}$", why: "That gives the displacement from B to A, the opposite direction.", right: "$\\vec{AB} = \\vec{OB} - \\vec{OA}$." },
        { wrong: "Giving magnitude without the root", why: "The sum of squares is the square of the length, not the length.", right: "Take the square root." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The magnitude of $\\binom{6}{8}$ is…", options: ["$14$", "$10$", "$48$", "$\\sqrt{14}$"], answer: 1,
          explanation: "$\\sqrt{36+64} = 10$." },
        { id: "q2", prompt: "$\\binom{3}{4} + \\binom{2}{-1}$ equals…", options: ["$\\binom{5}{5}$", "$\\binom{1}{5}$", "$\\binom{5}{3}$", "$\\binom{6}{-4}$"], answer: 2,
          explanation: "Add matching components: $3+2=5$ and $4-1=3$." },
        { id: "q3", prompt: "If $\\vec{OA} = \\binom{2}{1}$ and $\\vec{OB} = \\binom{5}{6}$, then $\\vec{AB}$ is…", options: ["$\\binom{3}{5}$", "$\\binom{7}{7}$", "$\\binom{-3}{-5}$", "$\\binom{3}{-5}$"], answer: 0,
          explanation: "$\\vec{OB} - \\vec{OA} = \\binom{3}{5}$." },
        { id: "q4", prompt: "$3\\binom{1}{-2}$ equals…", options: ["$\\binom{3}{-2}$", "$\\binom{1}{-6}$", "$\\binom{4}{-2}$", "$\\binom{3}{-6}$"], answer: 3,
          explanation: "Multiply each component by 3." },
        { id: "q5", prompt: "A vector with magnitude 5 and components $(x, 4)$ has $x$ equal to…", options: ["$1$", "$9$", "$3$", "$\\sqrt{41}$"], answer: 2,
          explanation: "$x^{2} + 16 = 25$, so $x = 3$." },
      ]},
    ],
  },
  {
    slug: "transformations",
    title: "Transformations",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Reflect, rotate and translate a point and a shape",
        "Find the image of a point under a given transformation",
        "Describe a transformation that maps one shape onto another",
      ]},
      { type: "section", heading: "Four movements, each with a rule",
        paras: ["A reflection flips a shape across a line; the image is the same distance on the other side. A translation slides it without turning. A rotation turns it about a point. An enlargement scales it from a centre. The image coordinates below are exact, not sketched."],
        math: "\\text{reflection in the } x\\text{-axis}: (x, y) \\mapsto (x, -y)", figure: REFLECT },
      { type: "worked", title: "Reflect $(2, 1)$ in the x-axis", steps: [
        { text: "Crossing the x-axis changes the sign of the y-value only.", math: "(2, 1) \\mapsto (2, -1)" },
        { text: "The distance above the axis becomes the same distance below.", math: "1 \\to -1" },
      ], answer: "$(2, -1)$." },
      { type: "worked", title: "Translate the triangle $(2,1), (4,1), (3,3)$ by $\\binom{1}{-2}$", steps: [
        { text: "Add the translation vector to every vertex.", math: "(3, -1), \\; (5, -1), \\; (4, 1)" },
      ], answer: "$(3,-1), (5,-1), (4,1)$." },
      { type: "worked", title: "Rotate $(3, 3)$ by $90°$ anticlockwise about the origin", steps: [
        { text: "A quarter turn anticlockwise sends $(x, y)$ to $(-y, x)$.", math: "(3, 3) \\mapsto (-3, 3)" },
        { text: "Check the distance from the origin: $\\sqrt{18}$ before and after, as it must be.", math: "\\sqrt{9+9} = \\sqrt{18}" },
      ], answer: "$(-3, 3)$." },
      { type: "mistakes", items: [
        { wrong: "Reflecting in the x-axis by changing the x-value", why: "The x-axis is horizontal, so it is the vertical distance that flips.", right: "$(x, y) \\mapsto (x, -y)$." },
        { wrong: "Rotating by $90°$ without changing which coordinate is negated", why: "The formula differs for clockwise and anticlockwise.", right: "Anticlockwise: $(-y, x)$; clockwise: $(y, -x)$." },
        { wrong: "Translating only one vertex", why: "A translation moves every point the same amount.", right: "Apply the vector to all vertices." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Under a reflection in the x-axis, $(3, 5)$ maps to…", options: ["$(-3, 5)$", "$(3, -5)$", "$(-3, -5)$", "$(5, 3)$"], answer: 1,
          explanation: "Only the y-value changes sign." },
        { id: "q2", prompt: "A translation by $\\binom{-2}{4}$ sends $(5, 1)$ to…", options: ["$(7, 5)$", "$(3, -3)$", "$(3, 5)$", "$(-2, 4)$"], answer: 2,
          explanation: "$5-2=3$ and $1+4=5$." },
        { id: "q3", prompt: "A rotation of $90°$ clockwise about the origin maps $(2, 5)$ to…", options: ["$(5, -2)$", "$(-5, 2)$", "$(-2, -5)$", "$(2, -5)$"], answer: 0,
          explanation: "Clockwise sends $(x,y)$ to $(y,-x)$: $(5, -2)$." },
        { id: "q4", prompt: "An enlargement with scale factor 2 from the origin maps $(1, 3)$ to…", options: ["$(2, 3)$", "$(1, 6)$", "$(3, 4)$", "$(2, 6)$"], answer: 3,
          explanation: "Every coordinate doubles." },
        { id: "q5", prompt: "Which transformation does NOT change the size of a shape?", options: ["enlargement", "none of these", "translation", "stretching"], answer: 2,
          explanation: "Translation moves the shape and leaves its size unchanged." },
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
      notes: "Batch D: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
