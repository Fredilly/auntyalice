/**
 * WAEC Mathematics — batch 8: the tracker's remaining gaps, part one.
 * Mensuration · Bearings · Sequences and Series · Change of Subject
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const PRISM = `
<svg viewBox="0 0 300 170" role="img" aria-label="A cuboid labelled with length, width and height">
  <polygon points="40,60 200,60 200,140 40,140" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2.5"/>
  <polygon points="40,60 85,30 245,30 200,60" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2.5"/>
  <polygon points="200,60 245,30 245,110 200,140" fill="#F7E9D7" stroke="#1F2A2E" stroke-width="2.5"/>
  <text x="110" y="158" font-size="12" font-family="sans-serif" fill="#0F7B6C">length</text>
  <text x="212" y="105" font-size="12" font-family="sans-serif" fill="#0F7B6C">height</text>
  <text x="120" y="50" font-size="12" font-family="sans-serif" fill="#0F7B6C">width</text>
</svg>`;

const BEARING = `
<svg viewBox="0 0 220 200" role="img" aria-label="A compass bearings diagram showing north and a bearing of 060 degrees">
  <circle cx="110" cy="100" r="78" fill="none" stroke="#CFD8DC" stroke-width="1.5"/>
  <line x1="110" y1="100" x2="110" y2="22" stroke="#1F2A2E" stroke-width="2.5"/>
  <text x="104" y="16" font-size="12" font-family="sans-serif" fill="#1F2A2E">N</text>
  <line x1="110" y1="100" x2="178" y2="60" stroke="#FF6B2C" stroke-width="2.5"/>
  <path d="M110,60 A40,40 0 0 1 150,80" fill="none" stroke="#FF6B2C" stroke-width="2"/>
  <text x="118" y="72" font-size="12" font-family="sans-serif" fill="#FF6B2C">060</text>
  <circle cx="110" cy="100" r="3" fill="#1F2A2E"/>
</svg>`;

const LESSONS = [
  {
    slug: "mensuration",
    title: "Mensuration",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the volume and total surface area of a cuboid and a cylinder",
        "Use the correct formula for the volume of a cone and a sphere",
        "Convert between units of length, area and volume",
      ]},
      { type: "figure", svg: PRISM, caption: "A cuboid. Volume is the space inside; surface area is the six faces." },
      { type: "section", heading: "Volume and surface area are different questions", paras: [
        "Volume measures what fits inside, in cubic units. Surface area measures the skin, in square units. A question that says 'how much paint' wants surface area; 'how much water' wants volume.",
      ], math: "V = l \\times w \\times h" },
      { type: "section", heading: "The solids you must know", paras: [
        "Cylinder: $V = \\pi r^{2}h$. Cone: $V = \\frac{1}{3}\\pi r^{2}h$ — one third of the cylinder it sits in. Sphere: $V = \\frac{4}{3}\\pi r^{3}$.",
      ]},
      { type: "worked", title: "A cylinder of radius 7 cm and height 10 cm", steps: [
        { text: "Write the volume formula.", math: "V = \\pi r^{2}h" },
        { text: "Substitute, using $\\pi \\approx \\frac{22}{7}$.", math: "V = \\frac{22}{7} \\times 7 \\times 7 \\times 10" },
        { text: "Cancel before you multiply.", math: "V = 22 \\times 7 \\times 10 = 1540" },
      ], answer: "$1540$ cm³." },
      { type: "mistakes", items: [
        { wrong: "Using the diameter as the radius", why: "Every circle formula uses $r$; a diameter of 14 means a radius of 7, and that squares into a four-fold error.", right: "Halve the diameter before substituting." },
        { wrong: "Forgetting the $\\frac{1}{3}$ for a cone", why: "A cone is one third of the cylinder with the same base and height.", right: "$V = \\frac{1}{3}\\pi r^{2}h$." },
        { wrong: "Converting 1 m² to 100 cm²", why: "Area scales by the square of the length factor: 1 m = 100 cm, so 1 m² = 10,000 cm².", right: "Square the factor for area, cube it for volume." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Volume of a cuboid 4 cm by 3 cm by 5 cm?", options: ["$12$", "$47$", "$60$", "$94$"], answer: 2,
          explanation: "$4 \\times 3 \\times 5 = 60$ cm³." },
        { id: "q2", prompt: "Volume of a cylinder with $r = 7$ and $h = 10$, using $\\pi = \\frac{22}{7}$?", options: ["$1540$", "$220$", "$440$", "$3080$"], answer: 0,
          explanation: "$\\frac{22}{7} \\times 49 \\times 10 = 1540$." },
        { id: "q3", prompt: "A cone and a cylinder share the same base and height. The cone's volume is…", options: ["equal", "one third", "one half", "three times"], answer: 1,
          explanation: "The cone is exactly one third of the cylinder." },
        { id: "q4", prompt: "How many square centimetres are in one square metre?", options: ["$100$", "$1000$", "$10{,}000$", "$100{,}000$"], answer: 2,
          explanation: "$100 \\times 100 = 10{,}000$." },
        { id: "q5", prompt: "Surface area of a cube of side 3 cm?", options: ["$27$", "$36$", "$54$", "$9$"], answer: 2,
          explanation: "Six faces of $9$ each." },
      ]},
    ],
  },

  {
    slug: "bearings",
    title: "Bearings",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Measure a bearing clockwise from north, in three figures",
        "Find a back bearing",
        "Solve a two-leg journey using a sketch",
      ]},
      { type: "figure", svg: BEARING, caption: "Bearings are measured clockwise from north. This bearing is 060°." },
      { type: "section", heading: "Three rules, always", paras: [
        "Bearings start at **north**, turn **clockwise**, and are written with **three figures** — 60° is written 060°. North is 000°, east is 090°, south is 180°, west is 270°.",
      ]},
      { type: "section", heading: "Back bearings", paras: [
        "The bearing from B back to A is the bearing from A to B plus or minus 180°. If the answer passes 360, subtract 360.",
      ], math: "B = F \\pm 180", note: "B is the back bearing and F the forward bearing." },
      { type: "worked", title: "A bearing of 060° from A. What is the bearing of A from B?", steps: [
        { text: "Add 180.", math: "60 + 180 = 240" },
        { text: "The result is under 360, so no subtraction is needed." },
      ], answer: "The back bearing is 240°." },
      { type: "mistakes", items: [
        { wrong: "Measuring anticlockwise", why: "Bearings are clockwise from north without exception.", right: "Start at north, turn right." },
        { wrong: "Writing 60 instead of 060", why: "Three figures removes ambiguity between 060 and 006.", right: "Pad with a leading zero." },
        { wrong: "Adding 180 when it overshoots 360", why: "300 + 180 = 480 is not a bearing.", right: "Subtract 360 to bring it back into range." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A bearing of 090° points…", options: ["north", "east", "south", "west"], answer: 1,
          explanation: "090 is a quarter turn clockwise from north: east." },
        { id: "q2", prompt: "The bearing of A from B, given the bearing of B from A is 120°?", options: ["060°", "$240$", "$300$", "$120$"], answer: 2,
          explanation: "$120 + 180 = 300$." },
        { id: "q3", prompt: "How is a bearing of 45° correctly written?", options: ["45", "045", "405", "0045"], answer: 1,
          explanation: "Three figures." },
        { id: "q4", prompt: "The back bearing of 300° is…", options: ["120°", "$480$", "$060$", "$240$"], answer: 0,
          explanation: "$300 + 180 = 480$, then $480 - 360 = 120$." },
        { id: "q5", prompt: "Bearings are measured from…", options: ["east, clockwise", "north, clockwise", "north, anticlockwise", "south, clockwise"], answer: 1,
          explanation: "North, clockwise, always." },
      ]},
    ],
  },

  {
    slug: "sequences-and-series",
    title: "Sequences and Series",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the nth term of an arithmetic progression",
        "Sum the first n terms of an arithmetic progression",
        "Recognise a geometric progression and its common ratio",
      ]},
      { type: "section", heading: "Arithmetic: add the same amount each time", paras: [
        "An arithmetic progression has a common difference $d$. The nth term grows from the first term $a$ by $n-1$ steps.",
      ], math: "T_{n} = a + (n - 1)d" },
      { type: "worked", title: "Find the 20th term and the sum of the first 20 terms of 5, 8, 11, …", steps: [
        { text: "Identify the first term and common difference.", math: "a = 5, \\quad d = 3" },
        { text: "Use the nth term formula.", math: "T_{20} = 5 + 19 \\times 3 = 62" },
        { text: "Sum with the average-of-ends formula.", math: "S_{20} = \\frac{20}{2}(5 + 62) = 670" },
      ], answer: "The 20th term is 62 and the sum is 670." },
      { type: "section", heading: "Geometric: multiply by the same amount", paras: [
        "A geometric progression has a common ratio $r$: each term is the previous one times $r$. 2, 6, 18, 54 has $r = 3$.",
      ], math: "T_{n} = ar^{n-1}" },
      { type: "mistakes", items: [
        { wrong: "Using $n$ instead of $n-1$", why: "The first term is already one step; the 20th term is 19 steps from the first.", right: "$a + (n-1)d$." },
        { wrong: "Averaging only the first and last term when the last is unknown", why: "The formula needs $T_{n}$; find it first.", right: "Find $T_{n}$, then sum." },
        { wrong: "Calling any pattern geometric", why: "Geometric requires a constant ratio, not a constant difference.", right: "Divide consecutive terms to test." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The 10th term of 2, 5, 8, …", options: ["$29$", "$32$", "$27$", "$30$"], answer: 0,
          explanation: "$2 + 9 \\times 3 = 29$." },
        { id: "q2", prompt: "Common ratio of 3, 12, 48…", options: ["$3$", "$4$", "$9$", "$12$"], answer: 1,
          explanation: "$12 \\div 3 = 4$." },
        { id: "q3", prompt: "Sum of the first 10 terms of 1, 2, 3, …", options: ["$45$", "$55$", "$50$", "$100$"], answer: 1,
          explanation: "$\\frac{10}{2}(1+10) = 55$." },
        { id: "q4", prompt: "The 5th term of a geometric progression with $a=2$, $r=3$?", options: ["$162$", "$54$", "$486$", "$18$"], answer: 0,
          explanation: "$2 \\times 3^{4} = 162$." },
        { id: "q5", prompt: "A sequence with a constant difference is…", options: ["geometric", "arithmetic", "harmonic", "random"], answer: 1,
          explanation: "Constant difference defines arithmetic." },
      ]},
    ],
  },

  {
    slug: "change-of-subject",
    title: "Change of Subject",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Rearrange a formula to make a named variable the subject",
        "Undo operations in reverse order",
        "Handle a variable that appears twice",
      ]},
      { type: "section", heading: "Undo in reverse", paras: [
        "To isolate a variable, undo what was done to it — last operation first. If $x$ was multiplied then squared, square-root first and divide second.",
      ]},
      { type: "worked", title: "Make r the subject of the volume of a cone", steps: [
        { text: "Multiply both sides by 3.", math: "3V = \\pi r^{2}h" },
        { text: "Divide by $\\pi h$.", math: "\\frac{3V}{\\pi h} = r^{2}" },
        { text: "Square root both sides.", math: "r = \\sqrt{\\frac{3V}{\\pi h}}" },
      ], answer: "$r = \\sqrt{3V / (\\pi h)}$." },
      { type: "section", heading: "When the variable appears twice", paras: [
        "Collect every term containing the subject on one side, factor it out, then divide by the bracket.",
      ], note: "If $ax + bx = c$, then $x(a + b) = c$ and $x = c/(a+b)$." },
      { type: "mistakes", items: [
        { wrong: "Undoing in the order the operations were written", why: "Inverse operations work backwards: the last thing done is the first thing undone.", right: "Reverse order." },
        { wrong: "Square-rooting only one side", why: "Whatever you do to one side must be done to the other.", right: "Apply the operation to the whole of both sides." },
        { wrong: "Dividing by a sum without bracketing", why: "$3V/\\pi h$ is not $3V/\\pi \\times h$.", right: "Bracket the whole denominator." },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "Make $x$ the subject of $y = 3x + 2$.",
                            "options": [
                                      "$x = \\frac{y-2}{3}$",
                                      "$x = \\frac{y}{3} - 2$",
                                      "$x = 3y - 2$",
                                      "$x = \\frac{y+2}{3}$"
                            ],
                            "answer": 0,
                            "explanation": "Subtract 2, then divide by 3."
                  },
                  {
                            "id": "q2",
                            "prompt": "Make $t$ the subject of $v = u + at$.",
                            "options": [
                                      "$t = v - u - a$",
                                      "$t = \\frac{v-u}{a}$",
                                      "$t = \\frac{v+u}{a}$",
                                      "$t = \\frac{a}{v-u}$"
                            ],
                            "answer": 1,
                            "explanation": "Subtract $u$, then divide by $a$."
                  },
                  {
                            "id": "q3",
                            "prompt": "Make $r$ the subject of $A = \\pi r^{2}$.",
                            "options": [
                                      "$r = \\frac{A}{2\\pi}$",
                                      "$r = \\frac{A^{2}}{\\pi}$",
                                      "$r = \\sqrt{\\frac{A}{\\pi}}$",
                                      "$r = \\pi A^{2}$"
                            ],
                            "answer": 2,
                            "explanation": "Divide by $\\pi$, then square root."
                  },
                  {
                            "id": "q4",
                            "prompt": "From $ax + bx = c$, $x$ equals…",
                            "options": [
                                      "$\\frac{c}{ab}$",
                                      "$c - a - b$",
                                      "$\\frac{a+b}{c}$",
                                      "$\\frac{c}{a+b}$"
                            ],
                            "answer": 3,
                            "explanation": "Factor out $x$, then divide."
                  },
                  {
                            "id": "q5",
                            "prompt": "Which operation undoes squaring?",
                            "options": [
                                      "square root",
                                      "halving",
                                      "doubling",
                                      "cubing"
                            ],
                            "answer": 0,
                            "explanation": "The square root is the inverse of squaring."
                  }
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
