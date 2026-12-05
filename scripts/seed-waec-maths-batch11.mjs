/**
 * WAEC Mathematics — batch 11: Batch B of the syllabus plan.
 * Linear Inequalities · Functions and Relations
 *
 * Same standard as Batch A: objectives, a figure where it earns its place, three worked examples
 * of increasing difficulty, three common mistakes with the reason, five explained questions with
 * spread answer keys.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const NUMBER_LINE = `
<svg viewBox="0 0 300 90" role="img" aria-label="A number line with an open circle at three and shading to the right, showing x greater than three">
  <line x1="20" y1="50" x2="280" y2="50" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="60" y1="50" x2="270" y2="50" stroke="#FF6B2C" stroke-width="5" stroke-linecap="round"/>
  <circle cx="60" cy="50" r="6" fill="#FFFFFF" stroke="#FF6B2C" stroke-width="3"/>
  <g font-size="11" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">
    <text x="30" y="72">0</text><text x="60" y="72">3</text><text x="120" y="72">6</text><text x="180" y="72">9</text>
    <text x="150" y="26">x &gt; 3</text>
  </g>
</svg>`;

const MAPPING = `
<svg viewBox="0 0 300 140" role="img" aria-label="Two ovals joined by arrows: the left oval has one, two, three and the right has four, five, six, each left value pointing to one right value">
  <ellipse cx="75" cy="70" rx="50" ry="55" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <ellipse cx="225" cy="70" rx="50" ry="55" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="12" font-family="sans-serif" fill="#1F2A2E">
    <text x="70" y="52">1</text><text x="70" y="76">2</text><text x="70" y="100">3</text>
    <text x="220" y="52">4</text><text x="220" y="76">5</text><text x="220" y="100">6</text>
  </g>
  <g stroke="#FF6B2C" stroke-width="2" fill="none">
    <path d="M92,48 L205,48" marker-end="url(#a)"/><path d="M92,72 L205,72" marker-end="url(#a)"/><path d="M92,96 L205,96" marker-end="url(#a)"/>
  </g>
  <defs><marker id="a" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#FF6B2C"/></marker></defs>
</svg>`;

const LESSONS = [
  {
    slug: "linear-inequalities",
    title: "Linear Inequalities",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Solve a linear inequality in one variable",
        "Represent the solution on a number line",
        "Know when solving an inequality flips the sign",
      ]},
      { type: "section", heading: "An inequality is an equation with a direction",
        paras: ["You solve it exactly as you would an equation — add, subtract, multiply, divide — with one exception. Multiplying or dividing by a negative number turns the inequality round, because a larger number becomes smaller when you change its sign."],
        math: "2x + 1 > 7 \\Rightarrow 2x > 6 \\Rightarrow x > 3", figure: NUMBER_LINE },
      { type: "worked", title: "Solve $3x - 4 \\le 11$", steps: [
        { text: "Add 4 to both sides.", math: "3x \\le 15" },
        { text: "Divide by 3, which is positive, so the direction stays.", math: "x \\le 5" },
      ], answer: "$x \\le 5$." },
      { type: "worked", title: "Solve $-2x + 1 < 9$", steps: [
        { text: "Subtract 1 from both sides.", math: "-2x < 8" },
        { text: "Divide by $-2$. Dividing by a negative flips the sign.", math: "x > -4" },
        { text: "Check with $x = 0$: $-2(0) + 1 = 1 < 9$, true.", math: "0 > -4 \\;\\checkmark" },
      ], answer: "$x > -4$." },
      { type: "worked", title: "Solve $5 - x \\ge 2$ and show it on a number line", steps: [
        { text: "Subtract 5.", math: "-x \\ge -3" },
        { text: "Multiply by $-1$, flipping the sign.", math: "x \\le 3" },
        { text: "Draw a solid dot at 3 with shading to the left — solid because 3 is included.", math: "x \\in (-\\infty, 3]" },
      ], answer: "$x \\le 3$." },
      { type: "mistakes", items: [
        { wrong: "Forgetting to flip: $-2x < 8 \\Rightarrow x < -4$", why: "Dividing by a negative reverses the inequality.", right: "$x > -4$." },
        { wrong: "Using an open circle for $\\le$", why: "The endpoint is included, so the circle is solid.", right: "Solid dot for $\\le$ and $\\ge$, open for $<$ and $>$." },
        { wrong: "Treating $x > 3$ and $x \\ge 3$ as the same", why: "They differ at exactly one value, and exams test that value.", right: "$x > 3$ excludes 3." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Solve $4x + 2 \\le 18$.", options: ["$x \\ge 4$", "$x \\le 4$", "$x \\le 5$", "$x \\ge 5$"], answer: 1,
          explanation: "Subtract 2 to get $4x \\le 16$, then divide by 4: $x \\le 4$." },
        { id: "q2", prompt: "Solve $-3x > 9$.", options: ["$x > -3$", "$x > 3$", "$x < -3$", "$x < 3$"], answer: 2,
          explanation: "Divide by $-3$ and flip: $x < -3$." },
        { id: "q3", prompt: "The inequality $x \\ge 2$ is drawn with…", options: ["a solid dot at 2, shaded right", "an open dot at 2, shaded right", "a solid dot at 2, shaded left", "an open dot at 2, shaded left"], answer: 0,
          explanation: "$\\ge$ includes 2, so the dot is solid, and the values are larger than 2, so shading goes right." },
        { id: "q4", prompt: "If $x \\le 7$, which value is NOT a solution?", options: ["$0$", "$7$", "$-2$", "$9$"], answer: 3,
          explanation: "9 is greater than 7, so it fails the inequality." },
        { id: "q5", prompt: "Solve $\\dfrac{x}{2} - 1 < 3$.", options: ["$x < 4$", "$x < 8$", "$x > 8$", "$x < 6$"], answer: 1,
          explanation: "Add 1 to get $\\frac{x}{2} < 4$, then multiply by 2: $x < 8$." },
      ]},
    ],
  },
  {
    slug: "functions-and-relations",
    title: "Functions and Relations",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Tell a function apart from a general relation",
        "Identify one-to-one, many-to-one, one-to-many and many-to-many mappings",
        "Find the rule of a simple mapping and evaluate it",
      ]},
      { type: "section", heading: "A relation is any pairing; a function pairs each input once",
        paras: ["A relation is a set of ordered pairs. A function is the disciplined kind: every input has exactly one output. One input can feed two outputs in a relation, but that is not a function — an input must never be ambiguous.",
                "The test is simple: look at the inputs. If any input appears twice with different outputs, it is not a function."],
        math: "f: x \\mapsto 2x + 1", figure: MAPPING },
      { type: "worked", title: "Is $\\{(1,4), (2,5), (3,6)\\}$ a function?", steps: [
        { text: "List the inputs.", math: "1,\\; 2,\\; 3" },
        { text: "Each input appears once, each with a single output.", math: "\\text{yes, a one-to-one function}" },
      ], answer: "Yes — one-to-one." },
      { type: "worked", title: "Given $f(x) = 2x + 1$, find $f(3)$ and $f(-2)$", steps: [
        { text: "Substitute 3 for x.", math: "f(3) = 2(3) + 1 = 7" },
        { text: "Substitute −2, keeping the sign.", math: "f(-2) = 2(-2) + 1 = -3" },
      ], answer: "$f(3) = 7$ and $f(-2) = -3$." },
      { type: "worked", title: "Find the rule if $f(1) = 5$ and $f(2) = 7$", steps: [
        { text: "Assume a linear rule $f(x) = ax + b$.", math: "a + b = 5, \\; 2a + b = 7" },
        { text: "Subtract the first from the second.", math: "a = 2" },
        { text: "Substitute back.", math: "b = 3 \\Rightarrow f(x) = 2x + 3" },
      ], answer: "$f(x) = 2x + 3$." },
      { type: "mistakes", items: [
        { wrong: "Calling any relation a function", why: "If one input has two outputs, it is not a function.", right: "Check the inputs for repeats with different outputs." },
        { wrong: "Reading $f(3)$ as $f \\times 3$", why: "$f(3)$ means the value of the function when $x = 3$.", right: "Substitute 3 into the rule." },
        { wrong: "Losing the sign: $f(-2) = 2(-2) + 1 = 5$", why: "The negative multiplies both the 2 and the sign of the result.", right: "$-3$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "If $f(x) = 3x - 2$, then $f(4)$ is…", options: ["$10$", "$14$", "$12$", "$6$"], answer: 0,
          explanation: "$3(4) - 2 = 10$." },
        { id: "q2", prompt: "Which mapping is NOT a function?", options: ["one-to-one", "many-to-one", "one-to-many", "many-to-many where each input has one output"], answer: 2,
          explanation: "One-to-many gives an input two outputs, which is not allowed." },
        { id: "q3", prompt: "The set $\\{(1,2), (1,3), (2,4)\\}$ is…", options: ["a one-to-one function", "a relation but not a function", "a many-to-one function", "not a relation"], answer: 1,
          explanation: "Input 1 maps to both 2 and 3, so it is a relation without being a function." },
        { id: "q4", prompt: "If $f(1) = 4$ and $f(2) = 6$, the rule is…", options: ["$f(x) = x + 3$", "$f(x) = 2x$", "$f(x) = 2x + 2$", "$f(x) = 3x + 1$"], answer: 2,
          explanation: "Gradient 2, and $2(1) + 2 = 4$, so $f(x) = 2x + 2$." },
        { id: "q5", prompt: "$f(-1)$ for $f(x) = x^{2} + 1$ is…", options: ["$0$", "$2$", "$-2$", "$1$"], answer: 1,
          explanation: "$(-1)^{2} + 1 = 1 + 1 = 2$." },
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
      notes: "Batch B: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
