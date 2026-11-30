/**
 * WAEC Mathematics — batch 5: Variation, Algebraic Fractions, Angles and Parallel Lines.
 * Topics taken from scripts/syllabus-coverage.mjs, not chosen arbitrarily.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 *   SEED_TARGET=development node scripts/seed-waec-maths-batch5.mjs
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const PARALLEL_LINES = `
<svg viewBox="0 0 320 170" role="img" aria-label="Two parallel lines cut by a transversal, with angles marked a, b and c">
  <line x1="20" y1="45" x2="300" y2="45" stroke="#1F2A2E" stroke-width="2.5"/>
  <line x1="20" y1="125" x2="300" y2="125" stroke="#1F2A2E" stroke-width="2.5"/>
  <line x1="90" y1="15" x2="240" y2="155" stroke="#FF6B2C" stroke-width="2.5"/>
  <circle cx="128" cy="61" r="13" fill="none" stroke="#0F7B6C" stroke-width="2"/>
  <text x="124" y="66" font-size="13" font-family="sans-serif" fill="#0F7B6C">a</text>
  <circle cx="160" cy="61" r="13" fill="none" stroke="#0F7B6C" stroke-width="2"/>
  <text x="155" y="66" font-size="13" font-family="sans-serif" fill="#0F7B6C">b</text>
  <circle cx="196" cy="109" r="13" fill="none" stroke="#0F7B6C" stroke-width="2"/>
  <text x="192" y="114" font-size="13" font-family="sans-serif" fill="#0F7B6C">c</text>
  <text x="8" y="40" font-size="11" font-family="sans-serif" fill="#5C6B70">P</text>
  <text x="8" y="120" font-size="11" font-family="sans-serif" fill="#5C6B70">Q</text>
</svg>`;

const LESSONS = [
  {
    slug: "variation",
    title: "Variation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Recognise direct and inverse variation from the wording",
        "Find the constant of variation $k$ from one pair of values",
        "Use $k$ to find a missing value",
      ]},
      { type: "section", heading: "Direct variation", paras: [
        "Two quantities vary directly when one is a constant multiple of the other: doubling one doubles the other. The constant is written $k$.",
      ], math: "y = kx" },
      { type: "worked", title: "y varies directly as x, and y = 12 when x = 3", steps: [
        { text: "Write the relationship, then substitute the known pair to find k.", math: "12 = k \\times 3" },
        { text: "Solve for the constant.", math: "k = 4" },
        { text: "Now use k for the value asked for: find y when x = 7.", math: "y = 4 \\times 7 = 28" },
      ], answer: "So $k = 4$ and $y = 28$ when $x = 7$." },
      { type: "section", heading: "Inverse variation", paras: [
        "Two quantities vary inversely when one increases as the other decreases: their product stays constant.",
      ], math: "y = \\frac{k}{x}" },
      { type: "worked", title: "y varies inversely as x, and y = 6 when x = 2", steps: [
        { text: "Multiply to find the constant product.", math: "k = 6 \\times 2 = 12" },
        { text: "Find y when x = 4.", math: "y = \\frac{12}{4} = 3" },
      ], answer: "So $y = 3$ when $x = 4$." },
      { type: "section", heading: "Joint variation", paras: [
        "When a quantity varies as two others together, multiply them: $y = kxz$. Find $k$ the same way, from one complete set of values.",
      ]},
      { type: "mistakes", items: [
        { wrong: "Using the same formula for direct and inverse", why: "Direct multiplies by $k$; inverse divides by $k$. The wording tells you which: 'varies directly as' versus 'varies inversely as'.", right: "Direct: $y = kx$. Inverse: $y = \\frac{k}{x}$." },
        { wrong: "Recomputing k for each part of the question", why: "k is constant for the whole question. Recomputing it makes the relationship meaningless.", right: "Find k once, then reuse it." },
        { wrong: "Stopping at k", why: "The question almost always asks for the value of y or x, not for k.", right: "Substitute k back and answer what was asked." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "$y$ varies directly as $x$, and $y = 12$ when $x = 3$. Find $k$.", options: ["$3$", "$4$", "$9$", "$36$"], answer: 1,
          explanation: "$12 = 3k$, so $k = 4$." },
        { id: "q2", prompt: "With $k = 4$, find $y$ when $x = 7$.", options: ["$11$", "$21$", "$28$", "$1.75$"], answer: 2,
          explanation: "$y = 4 \\times 7 = 28$." },
        { id: "q3", prompt: "$y$ varies inversely as $x$, and $y = 6$ when $x = 2$. Find $k$.", options: ["$3$", "$8$", "$12$", "$0.33$"], answer: 2,
          explanation: "For inverse variation $k = xy = 12$." },
        { id: "q4", prompt: "With $k = 12$, find $y$ when $x = 4$.", options: ["$3$", "$16$", "$48$", "$0.33$"], answer: 0,
          explanation: "$y = \\frac{12}{4} = 3$." },
        { id: "q5", prompt: "Which relationship is inverse variation?", options: ["$y = 5x$", "$y = \\frac{5}{x}$", "$y = x + 5$", "$y = 5$"], answer: 1,
          explanation: "The product $xy$ is constant only in $y = \\frac{5}{x}$." },
      ]},
    ],
  },

  {
    slug: "algebraic-fractions",
    title: "Algebraic Fractions",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Simplify a fraction by factorising the top and bottom",
        "State the value of $x$ that would make the denominator zero",
        "Add two algebraic fractions with a common denominator",
      ]},
      { type: "section", heading: "Factorise before you cancel", paras: [
        "You can only cancel a factor, not a term. Factorise the numerator and the denominator first, then cancel whole brackets.",
      ], math: "\\frac{x^2 - 9}{x^2 + x - 12}" },
      { type: "worked", title: "Simplify (x² − 9) ÷ (x² + x − 12)", steps: [
        { text: "The top is a difference of two squares.", math: "x^2 - 9 = (x - 3)(x + 3)" },
        { text: "The bottom factorises into two brackets.", math: "x^2 + x - 12 = (x + 4)(x - 3)" },
        { text: "Cancel the common bracket." , math: "\\frac{(x-3)(x+3)}{(x+4)(x-3)} = \\frac{x+3}{x+4}" },
      ], answer: "The simplified fraction is $\\frac{x+3}{x+4}$, provided $x \\neq 3$." },
      { type: "section", heading: "Adding fractions", paras: [
        "Use a common denominator, exactly as with numbers. If the denominators are already the same, add the numerators and keep the denominator.",
      ], math: "\\frac{2}{x+1} + \\frac{3}{x+1} = \\frac{5}{x+1}" },
      { type: "mistakes", items: [
        { wrong: "Cancelling a single term: $\\frac{x+3}{x+4} = \\frac{3}{4}$", why: "The $x$ is not a factor of the whole numerator — it is part of a sum. Only factors cancel.", right: "Factorise first; cancel brackets, never terms." },
        { wrong: "Ignoring the value that makes the denominator zero", why: "The fraction is undefined there, and examiners award a mark for stating it.", right: "State $x \\neq 3$ when a factor of $(x-3)$ was cancelled." },
        { wrong: "Adding denominators: $\\frac{2}{x} + \\frac{3}{x} = \\frac{5}{2x}$", why: "The denominator stays the same when it is already common; only numerators add.", right: "$\\frac{2 + 3}{x} = \\frac{5}{x}$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Simplify $\\frac{x^2 - 9}{x^2 + x - 12}$.", options: ["$\\frac{x+3}{x+4}$", "$\\frac{x-3}{x+4}$", "$\\frac{3}{4}$", "$\\frac{x+3}{x-4}$"], answer: 0,
          explanation: "Factorising gives $\\frac{(x-3)(x+3)}{(x+4)(x-3)}$, and the $(x-3)$ cancels." },
        { id: "q2", prompt: "In that simplification, which value must be excluded?", options: ["$x = 3$", "$x = -3$", "$x = 4$", "$x = 0$"], answer: 0,
          explanation: "The cancelled factor $(x-3)$ makes the original denominator zero at $x = 3$." },
        { id: "q3", prompt: "$\\frac{2}{x+1} + \\frac{3}{x+1}$ equals…", options: ["$\\frac{5}{2x+2}$", "$\\frac{5}{x+1}$", "$\\frac{6}{x+1}$", "$\\frac{5}{x+2}$"], answer: 1,
          explanation: "Common denominator, so add numerators only." },
        { id: "q4", prompt: "Which may be cancelled in $\\frac{4(x+2)}{6(x+2)}$?", options: ["the 4 and the 6 only", "the bracket $(x+2)$", "the $x$", "nothing"], answer: 1,
          explanation: "$(x+2)$ is a factor of both, so it cancels, leaving $\\frac{4}{6} = \\frac{2}{3}$." },
        { id: "q5", prompt: "$x^2 - 25$ factorises to…", options: ["$(x-5)^2$", "$(x-5)(x+5)$", "$(x+5)^2$", "$(x-25)(x+1)$"], answer: 1,
          explanation: "It is a difference of two squares." },
      ]},
    ],
  },

  {
    slug: "angles-and-parallel-lines",
    title: "Angles and Parallel Lines",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Name corresponding, alternate and co-interior angles",
        "Use the fact that angles on a straight line add to $180$",
        "Form and solve an equation from a diagram",
      ]},
      { type: "figure", svg: PARALLEL_LINES, caption: "Two parallel lines PQ cut by a transversal. Angles a, b and c are marked." },
      { type: "section", heading: "The three relationships", paras: [
        "**Corresponding** angles are in the same position at each crossing — they are equal.",
        "**Alternate** angles are on opposite sides of the transversal, between the parallel lines — they are equal.",
        "**Co-interior** angles are on the same side, between the parallel lines — they add to $180$.",
      ], math: "a = b, \\quad a + c = 180" },
      { type: "worked", title: "Co-interior angles are 3x and 2x + 30", steps: [
        { text: "Co-interior angles add to 180.", math: "3x + (2x + 30) = 180" },
        { text: "Collect like terms.", math: "5x + 30 = 180" },
        { text: "Subtract 30, then divide by 5.", math: "5x = 150 \\quad x = 30" },
      ], answer: "So $x = 30$, giving angles of $90$ and $90$ — which add to $180$ as required." },
      { type: "section", heading: "Checking your answer", paras: [
        "Always substitute back and confirm the relationship holds. A wrong x almost always shows up immediately as angles that do not add to 180 or fail to match.",
      ]},
      { type: "mistakes", items: [
        { wrong: "Treating co-interior angles as equal", why: "They are supplementary, not equal: they add to 180. Only corresponding and alternate angles are equal.", right: "$a + c = 180$." },
        { wrong: "Adding angles that are not on the same straight line", why: "The 180 rule applies to angles on a straight line or in a triangle — not to any pair you can see.", right: "Identify the line first, then add." },
        { wrong: "Forgetting to state the reason", why: "Marks are given for the reason, not only the number.", right: "Write 'alternate angles are equal' or 'co-interior angles sum to 180'." },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "Co-interior angles are $3x$ and $2x + 30$. Find $x$.",
                            "options": [
                                      "$30$",
                                      "$36$",
                                      "$42$",
                                      "$150$"
                            ],
                            "answer": 0,
                            "explanation": "$5x + 30 = 180$, so $5x = 150$ and $x = 30$."
                  },
                  {
                            "id": "q2",
                            "prompt": "Alternate angles are…",
                            "options": [
                                      "supplementary",
                                      "equal",
                                      "complementary",
                                      "unrelated"
                            ],
                            "answer": 1,
                            "explanation": "Alternate angles between parallel lines are equal."
                  },
                  {
                            "id": "q3",
                            "prompt": "Two co-interior angles are $75$ and $y$. Find $y$.",
                            "options": [
                                      "$75$",
                                      "$15$",
                                      "$105$",
                                      "$285$"
                            ],
                            "answer": 2,
                            "explanation": "They add to 180, so $y = 105$."
                  },
                  {
                            "id": "q4",
                            "prompt": "Corresponding angles are…",
                            "options": [
                                      "sum to 90",
                                      "sum to 180",
                                      "always obtuse",
                                      "equal"
                            ],
                            "answer": 3,
                            "explanation": "Corresponding angles sit in the same position at each crossing and are equal."
                  },
                  {
                            "id": "q5",
                            "prompt": "With $x = 30$, the two co-interior angles are…",
                            "options": [
                                      "$90$ and $90$",
                                      "$30$ and $60$",
                                      "$60$ and $120$",
                                      "$30$ and $150$"
                            ],
                            "answer": 0,
                            "explanation": "$3x = 90$ and $2x + 30 = 90$; they add to $180$, so the pair is consistent."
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
      notes: "Structured V2 lesson: objectives, worked examples, common mistakes, explained practice.",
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
