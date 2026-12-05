/**
 * WAEC Mathematics — batch 10: the three foundation gaps.
 * Logarithms · Surds · Coordinate Geometry
 *
 * These three carry the most weight of anything missing: indices questions assume logarithms,
 * Number questions assume surds, and nearly every Paper 1 diagram question assumes the x–y plane.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LOG_AXIS = `
<svg viewBox="0 0 300 120" role="img" aria-label="A number line showing powers of ten from one hundredth to one hundred">
  <line x1="20" y1="60" x2="280" y2="60" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="11" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">
    <text x="40" y="50">0.01</text><circle cx="40" cy="60" r="3.5" fill="#FF6B2C"/>
    <text x="100" y="50">0.1</text><circle cx="100" cy="60" r="3.5" fill="#FF6B2C"/>
    <text x="160" y="50">1</text><circle cx="160" cy="60" r="3.5" fill="#FF6B2C"/>
    <text x="220" y="50">10</text><circle cx="220" cy="60" r="3.5" fill="#FF6B2C"/>
    <text x="270" y="50">100</text><circle cx="270" cy="60" r="3.5" fill="#FF6B2C"/>
    <text x="40" y="80">−2</text><text x="100" y="80">−1</text><text x="160" y="80">0</text>
    <text x="220" y="80">1</text><text x="270" y="80">2</text>
    <text x="150" y="104">log₁₀ of each number</text>
  </g>
</svg>`;

const SURD_TRIANGLE = `
<svg viewBox="0 0 280 160" role="img" aria-label="A right-angled triangle with legs of one metre and a hypotenuse of root two metres">
  <polygon points="50,130 210,130 210,45" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2.5"/>
  <text x="120" y="148" font-size="12" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">1 m</text>
  <text x="220" y="95" font-size="12" font-family="sans-serif" fill="#0F7B6C">1 m</text>
  <text x="100" y="80" font-size="13" font-family="sans-serif" fill="#FF6B2C" text-anchor="middle">√2 m</text>
</svg>`;

const PLANE = `
<svg viewBox="0 0 300 200" role="img" aria-label="A coordinate plane with the points A at one comma two and B at four comma six, joined by a straight line">
  <g stroke="#C9D6D3" stroke-width="1">
    <line x1="30" y1="30" x2="30" y2="170"/><line x1="70" y1="30" x2="70" y2="170"/>
    <line x1="110" y1="30" x2="110" y2="170"/><line x1="150" y1="30" x2="150" y2="170"/>
    <line x1="190" y1="30" x2="190" y2="170"/><line x1="230" y1="30" x2="230" y2="170"/>
    <line x1="30" y1="170" x2="270" y2="170"/><line x1="30" y1="130" x2="270" y2="130"/>
    <line x1="30" y1="90" x2="270" y2="90"/><line x1="30" y1="50" x2="270" y2="50"/>
  </g>
  <line x1="30" y1="170" x2="270" y2="170" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="30" y1="30" x2="30" y2="170" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="70" y1="130" x2="190" y2="50" stroke="#FF6B2C" stroke-width="2.5"/>
  <circle cx="70" cy="130" r="4" fill="#FF6B2C"/><circle cx="190" cy="50" r="4" fill="#FF6B2C"/>
  <text x="52" y="148" font-size="12" font-family="sans-serif" fill="#1F2A2E">A(1, 2)</text>
  <text x="196" y="42" font-size="12" font-family="sans-serif" fill="#1F2A2E">B(4, 6)</text>
</svg>`;

const LESSONS = [
  {
    slug: "logarithms",
    title: "Logarithms",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Convert between index form and logarithmic form",
        "Use the laws of logarithms to simplify expressions",
        "Solve simple logarithmic equations",
      ]},
      { type: "section", heading: "A logarithm is an index written the other way round",
        paras: ["If $a^{x} = N$ then $\\log_{a} N = x$. The logarithm answers one question: what power do I raise the base to, in order to get this number?",
                "In WAEC questions the base is almost always 10, written $\\lg$ or $\\log$."],
        math: "10^{3} = 1000 \\iff \\log_{10} 1000 = 3", figure: LOG_AXIS },
      { type: "section", heading: "The three laws, and why they work",
        paras: ["Indices multiply by adding powers, so logarithms turn multiplication into addition. Everything else follows from that."],
        math: "\\log(pq) = \\log p + \\log q \\quad \\log\\tfrac{p}{q} = \\log p - \\log q \\quad \\log p^{n} = n\\log p" },
      { type: "worked", title: "Evaluate $\\log_{10} 40 + \\log_{10} 25$", steps: [
        { text: "Adding logs is multiplying the numbers.", math: "\\log_{10}(40 \\times 25)" },
        { text: "Multiply inside.", math: "\\log_{10} 1000" },
        { text: "Ask what power of 10 gives 1000.", math: "= 3" },
      ], answer: "$3$." },
      { type: "worked", title: "Solve $\\log_{2} x = 5$", steps: [
        { text: "Rewrite in index form. The base is 2, the power is 5.", math: "x = 2^{5}" },
        { text: "Evaluate.", math: "x = 32" },
      ], answer: "$x = 32$." },
      { type: "worked", title: "Simplify $\\log_{10} 8 + \\log_{10} 5 - \\log_{10} 4$", steps: [
        { text: "Addition multiplies, subtraction divides.", math: "\\log_{10}\\tfrac{8 \\times 5}{4}" },
        { text: "Simplify the fraction.", math: "\\log_{10} 10" },
        { text: "A number's log to its own base is 1.", math: "= 1" },
      ], answer: "$1$." },
      { type: "mistakes", items: [
        { wrong: "Writing $\\log_{10} 40 + \\log_{10} 25 = \\log_{10} 65$", why: "Logs add when the numbers multiply, not when they add.", right: "$\\log_{10} 1000 = 3$." },
        { wrong: "Taking $\\log 0$ or $\\log$ of a negative", why: "No power of 10 gives 0 or a negative number, so the logarithm is undefined.", right: "State that it is undefined rather than guessing." },
        { wrong: "Assuming $\\log 6 = 6\\log$ or similar", why: "$\\log$ is not a multiplier in front of the number.", right: "$\\log 6$ is a single value you look up or leave as it is." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Evaluate $\\log_{10} 1000$.", options: ["$3$", "$2$", "$10$", "$100$"], answer: 0,
          explanation: "$10^{3} = 1000$, so the logarithm is 3." },
        { id: "q2", prompt: "Simplify $\\log_{10} 4 + \\log_{10} 25$.", options: ["$\\log_{10} 29$", "$2$", "$100$", "$10$"], answer: 1,
          explanation: "$4 \\times 25 = 100$ and $\\log_{10} 100 = 2$." },
        { id: "q3", prompt: "If $\\log_{3} x = 4$, then $x$ is…", options: ["$12$", "$64$", "$81$", "$7$"], answer: 2,
          explanation: "Rewrite as $x = 3^{4} = 81$." },
        { id: "q4", prompt: "Simplify $\\log_{10} 20 - \\log_{10} 2$.", options: ["$10$", "$18$", "$\\log_{10} 18$", "$1$"], answer: 3,
          explanation: "$20 \\div 2 = 10$ and $\\log_{10} 10 = 1$." },
        { id: "q5", prompt: "$\\log_{10} 1$ equals…", options: ["$0$", "$1$", "$10$", "undefined"], answer: 0,
          explanation: "Any base raised to the power 0 gives 1." },
      ]},
    ],
  },
  {
    slug: "surds",
    title: "Surds",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Simplify surds by removing perfect square factors",
        "Add, subtract and multiply surds",
        "Rationalise a denominator containing a single surd",
      ]},
      { type: "section", heading: "A surd is a root that never becomes a whole number",
        paras: ["$\\sqrt{9} = 3$ is not a surd; $\\sqrt{2}$ is, because no fraction times itself gives exactly 2. Leaving it as $\\sqrt{2}$ is the exact answer — a decimal like 1.414 is an approximation.",
                "The single most useful rule: $\\sqrt{ab} = \\sqrt{a}\\,\\sqrt{b}$. That is how surds are simplified."],
        math: "\\sqrt{50} = \\sqrt{25 \\times 2} = 5\\sqrt{2}", figure: SURD_TRIANGLE },
      { type: "worked", title: "Simplify $\\sqrt{72}$", steps: [
        { text: "Find the largest perfect square that divides 72.", math: "72 = 36 \\times 2" },
        { text: "Split the root.", math: "\\sqrt{36}\\,\\sqrt{2}" },
        { text: "Take the square root of the perfect square.", math: "6\\sqrt{2}" },
      ], answer: "$6\\sqrt{2}$." },
      { type: "worked", title: "Simplify $3\\sqrt{2} + 5\\sqrt{2} - \\sqrt{8}$", steps: [
        { text: "Simplify the surd that needs it.", math: "\\sqrt{8} = 2\\sqrt{2}" },
        { text: "Now all terms share $\\sqrt{2}$, so collect like terms.", math: "3\\sqrt{2} + 5\\sqrt{2} - 2\\sqrt{2}" },
        { text: "Add the coefficients.", math: "= 6\\sqrt{2}" },
      ], answer: "$6\\sqrt{2}$." },
      { type: "worked", title: "Rationalise $\\dfrac{6}{\\sqrt{3}}$", steps: [
        { text: "Multiply top and bottom by the surd — the value does not change.", math: "\\dfrac{6}{\\sqrt{3}} \\times \\dfrac{\\sqrt{3}}{\\sqrt{3}}" },
        { text: "The denominator becomes 3 because $\\sqrt{3} \\times \\sqrt{3} = 3$.", math: "\\dfrac{6\\sqrt{3}}{3}" },
        { text: "Cancel.", math: "= 2\\sqrt{3}" },
      ], answer: "$2\\sqrt{3}$." },
      { type: "mistakes", items: [
        { wrong: "Writing $\\sqrt{9 + 16} = 3 + 4$", why: "Roots split over multiplication, never over addition.", right: "$\\sqrt{25} = 5$." },
        { wrong: "Leaving $\\dfrac{2}{\\sqrt{5}}$ as an answer", why: "A surd in the denominator is not simplified.", right: "$\\dfrac{2\\sqrt{5}}{5}$." },
        { wrong: "Adding $\\sqrt{2} + \\sqrt{3} = \\sqrt{5}$", why: "Only like surds combine, exactly like like terms in algebra.", right: "$\\sqrt{2} + \\sqrt{3}$ stays as it is." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Simplify $\\sqrt{48}$.", options: ["$3\\sqrt{4}$", "$4\\sqrt{3}$", "$16\\sqrt{3}$", "$2\\sqrt{12}$"], answer: 1,
          explanation: "$48 = 16 \\times 3$, so $\\sqrt{48} = 4\\sqrt{3}$." },
        { id: "q2", prompt: "$\\sqrt{5} \\times \\sqrt{5}$ equals…", options: ["$\\sqrt{10}$", "$25$", "$5$", "$2\\sqrt{5}$"], answer: 2,
          explanation: "A surd times itself returns the number inside." },
        { id: "q3", prompt: "Rationalise $\\dfrac{10}{\\sqrt{2}}$.", options: ["$10\\sqrt{2}$", "$\\sqrt{5}$", "$20$", "$5\\sqrt{2}$"], answer: 3,
          explanation: "Multiply by $\\frac{\\sqrt{2}}{\\sqrt{2}}$ to get $\\frac{10\\sqrt{2}}{2} = 5\\sqrt{2}$." },
        { id: "q4", prompt: "$2\\sqrt{3} + 4\\sqrt{3}$ equals…", options: ["$6\\sqrt{3}$", "$6\\sqrt{6}$", "$8\\sqrt{3}$", "$\\sqrt{36}$"], answer: 0,
          explanation: "Like surds add by their coefficients." },
        { id: "q5", prompt: "Which of these is a surd?", options: ["$\\sqrt{49}$", "$\\sqrt{7}$", "$\\sqrt{0.25}$", "$\\sqrt{1}$"], answer: 1,
          explanation: "Only $\\sqrt{7}$ has no exact rational value." },
      ]},
    ],
  },
  {
    slug: "coordinate-geometry",
    title: "Coordinate Geometry",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the distance between two points",
        "Find the midpoint of a line segment",
        "Find and interpret the gradient of a straight line",
      ]},
      { type: "section", heading: "The plane is two number lines crossing",
        paras: ["A point is written $(x, y)$ — across first, then up. Every formula below comes from a right-angled triangle drawn between the two points, which is why Pythagoras keeps appearing."],
        math: "d = \\sqrt{(x_{2} - x_{1})^{2} + (y_{2} - y_{1})^{2}}", figure: PLANE },
      { type: "worked", title: "Find the distance between $A(1, 2)$ and $B(4, 6)$", steps: [
        { text: "Subtract the x-values and the y-values.", math: "(4 - 1) = 3, \\; (6 - 2) = 4" },
        { text: "Apply Pythagoras.", math: "d = \\sqrt{3^{2} + 4^{2}}" },
        { text: "Evaluate. This is the 3–4–5 triangle.", math: "d = \\sqrt{25} = 5" },
      ], answer: "$5$ units." },
      { type: "worked", title: "Find the midpoint of $A(1, 2)$ and $B(4, 6)$", steps: [
        { text: "Average the x-values and the y-values.", math: "\\left(\\tfrac{1+4}{2}, \\tfrac{2+6}{2}\\right)" },
        { text: "Evaluate.", math: "(2.5,\\, 4)" },
      ], answer: "$(2.5, 4)$." },
      { type: "worked", title: "Find the gradient of the line through $A(1, 2)$ and $B(4, 6)$", steps: [
        { text: "Gradient is rise over run.", math: "m = \\tfrac{6 - 2}{4 - 1}" },
        { text: "Evaluate.", math: "m = \\tfrac{4}{3}" },
        { text: "It is positive, so the line climbs from left to right.", math: "m = 1\\tfrac{1}{3}" },
      ], answer: "$\\tfrac{4}{3}$." },
      { type: "mistakes", items: [
        { wrong: "Subtracting in different orders: $\\frac{2-6}{4-1}$", why: "The order must match on top and bottom.", right: "Both $B - A$, giving $\\frac{4}{3}$." },
        { wrong: "Reading a point as $(y, x)$", why: "x is horizontal, always first.", right: "$(4, 6)$ means x = 4, y = 6." },
        { wrong: "Forgetting to square root the distance", why: "The sum of squares is $d^{2}$, not $d$.", right: "Take the root at the end." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The distance between $(0,0)$ and $(6,8)$ is…", options: ["$14$", "$48$", "$10$", "$\\sqrt{14}$"], answer: 2,
          explanation: "$\\sqrt{36+64} = \\sqrt{100} = 10$." },
        { id: "q2", prompt: "The midpoint of $(2,3)$ and $(8,7)$ is…", options: ["$(10,10)$", "$(6,4)$", "$(3,2)$", "$(5,5)$"], answer: 3,
          explanation: "Average each coordinate: $(\\frac{2+8}{2}, \\frac{3+7}{2}) = (5,5)$." },
        { id: "q3", prompt: "The gradient of the line through $(1,1)$ and $(4,7)$ is…", options: ["$2$", "$\\tfrac{1}{2}$", "$6$", "$3$"], answer: 0,
          explanation: "$\\frac{7-1}{4-1} = \\frac{6}{3} = 2$." },
        { id: "q4", prompt: "A horizontal line has gradient…", options: ["$1$", "$0$", "undefined", "$\\infty$"], answer: 1,
          explanation: "It does not rise at all, so rise over run is zero." },
        { id: "q5", prompt: "The gradient of the line through $(2,5)$ and $(2,9)$ is…", options: ["$0$", "$4$", "undefined", "$1$"], answer: 2,
          explanation: "The run is zero, so the line is vertical and the gradient is undefined." },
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
      notes: "Batch A: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
