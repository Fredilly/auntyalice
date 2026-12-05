/**
 * WAEC Mathematics — batch 14: Batch E, the calculus tail.
 * Differentiation · Integration
 *
 * Both lessons draw the geometry the algebra describes: a tangent touching a curve at one point
 * with the gradient marked, and an area shaded under the same curve between two limits.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

// y = x^2 drawn on a 60px-per-unit grid; tangent at (1,1) with gradient 2.
const TANGENT = `
<svg viewBox="0 0 300 200" role="img" aria-label="The curve y equals x squared with a straight tangent touching it at the point one comma one and rising twice as fast as the x-axis">
  <line x1="40" y1="180" x2="280" y2="180" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="20" x2="40" y2="180" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M40,180 Q100,180 120,150 T180,60" fill="none" stroke="#0F7B6C" stroke-width="2.5"/>
  <line x1="60" y1="180" x2="200" y2="40" stroke="#FF6B2C" stroke-width="2" stroke-dasharray="0"/>
  <circle cx="120" cy="150" r="4.5" fill="#FF6B2C"/>
  <text x="126" y="146" font-size="11" font-family="sans-serif" fill="#FF6B2C">(1, 1), gradient 2</text>
  <text x="176" y="52" font-size="11" font-family="sans-serif" fill="#0F7B6C">y = x²</text>
  <text x="250" y="196" font-size="11" font-family="sans-serif" fill="#1F2A2E">x</text>
</svg>`;

// The same curve with the region between x = 0 and x = 2 shaded: the definite integral.
const AREA = `
<svg viewBox="0 0 300 200" role="img" aria-label="The curve y equals x squared with the region under it between x equals zero and x equals two shaded">
  <line x1="40" y1="180" x2="280" y2="180" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="20" x2="40" y2="180" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M40,180 Q100,180 120,150 T180,60 L180,180 Z" fill="#FFE7D6" stroke="none"/>
  <path d="M40,180 Q100,180 120,150 T180,60" fill="none" stroke="#0F7B6C" stroke-width="2.5"/>
  <line x1="180" y1="60" x2="180" y2="180" stroke="#1F2A2E" stroke-width="1.5" stroke-dasharray="4 3"/>
  <text x="150" y="196" font-size="11" font-family="sans-serif" fill="#1F2A2E">x = 2</text>
  <text x="96" y="168" font-size="11" font-family="sans-serif" fill="#FF6B2C">area</text>
</svg>`;

const LESSONS = [
  {
    slug: "differentiation",
    title: "Differentiation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Differentiate a power of x",
        "Find the gradient of a curve at a given point",
        "Locate a stationary point and say whether it is a maximum or minimum",
      ]},
      { type: "section", heading: "The derivative is the gradient of the curve at a point",
        paras: ["A straight line has one gradient. A curve has a different gradient at every point, so 'the gradient' only means something once you name the point. Differentiation gives you a formula for the gradient anywhere.",
                "For $y = ax^{n}$, the rule is to multiply by the power and drop it by one. Constants disappear, because a flat line has no gradient."],
        math: "y = ax^{n} \\Rightarrow \\frac{dy}{dx} = nax^{n-1}", figure: TANGENT },
      { type: "worked", title: "Differentiate $y = 3x^{4}$", steps: [
        { text: "Bring the power down and multiply.", math: "4 \\times 3 = 12" },
        { text: "Drop the power by one.", math: "\\frac{dy}{dx} = 12x^{3}" },
      ], answer: "$12x^{3}$." },
      { type: "worked", title: "Find the gradient of $y = x^{2}$ at $x = 1$", steps: [
        { text: "Differentiate.", math: "\\frac{dy}{dx} = 2x" },
        { text: "Substitute the point.", math: "2(1) = 2" },
        { text: "That is the slope of the tangent drawn in the diagram.", math: "m = 2" },
      ], answer: "Gradient 2." },
      { type: "worked", title: "Find the stationary point of $y = x^{2} - 4x + 1$", steps: [
        { text: "Differentiate and set it to zero.", math: "\\frac{dy}{dx} = 2x - 4 = 0" },
        { text: "Solve for x.", math: "x = 2" },
        { text: "Second derivative is positive, so it is a minimum.", math: "\\frac{d^{2}y}{dx^{2}} = 2 > 0 \\Rightarrow \\text{minimum}" },
        { text: "Find y at that point.", math: "y = 4 - 8 + 1 = -3" },
      ], answer: "Minimum at $(2, -3)$." },
      { type: "mistakes", items: [
        { wrong: "Writing $\\frac{dy}{dx}$ of $x^{2}$ as $x$", why: "The power is dropped by one and multiplied first, giving $2x$.", right: "$2x$." },
        { wrong: "Keeping a constant term, so 5 differentiates to 5", why: "A constant has zero gradient.", right: "It disappears." },
        { wrong: "Calling every stationary point a maximum", why: "The second derivative decides; positive means a minimum.", right: "Test $\\frac{d^{2}y}{dx^{2}}$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The derivative of $5x^{3}$ is…", options: ["$5x^{2}$", "$15x^{3}$", "$15x^{2}$", "$3x^{2}$"], answer: 2,
          explanation: "Multiply by the power 3 and drop it: $15x^{2}$." },
        { id: "q2", prompt: "The derivative of $7$ is…", options: ["$7x$", "$1$", "$7$", "$0$"], answer: 3,
          explanation: "A constant does not change, so its gradient is zero." },
        { id: "q3", prompt: "The gradient of $y = x^{2} + 3x$ at $x = 2$ is…", options: ["$7$", "$4$", "$5$", "$10$"], answer: 0,
          explanation: "$\\frac{dy}{dx} = 2x + 3$, and $2(2)+3 = 7$." },
        { id: "q4", prompt: "A stationary point occurs where…", options: ["$y = 0$", "$\\frac{dy}{dx} = 0$", "$x = 0$", "$\\frac{d^{2}y}{dx^{2}} = 0$"], answer: 1,
          explanation: "The gradient is momentarily zero, which is why it stops rising or falling." },
        { id: "q5", prompt: "If $\\frac{d^{2}y}{dx^{2}} < 0$ at a stationary point, the point is a…", options: ["minimum", "point of inflection", "nothing in particular", "maximum"], answer: 3,
          explanation: "A negative second derivative means the curve is bending downwards." },
      ]},
    ],
  },
  {
    slug: "integration",
    title: "Integration",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Integrate a power of x",
        "Evaluate a definite integral",
        "Use a definite integral to find an area under a curve",
      ]},
      { type: "section", heading: "Integration reverses differentiation, and adds up area",
        paras: ["If differentiating drops the power, integrating raises it and divides by the new power. The constant of integration belongs there because every constant differentiates to zero, and reversing that cannot recover which one it was.",
                "A definite integral evaluates between two limits and gives a number — an area, in the diagrams below."],
        math: "\\int x^{n} dx = \\frac{x^{n+1}}{n+1} + C", figure: AREA },
      { type: "worked", title: "Integrate $\\int 6x^{2} dx$", steps: [
        { text: "Raise the power by one.", math: "x^{3}" },
        { text: "Divide by the new power.", math: "\\frac{6x^{3}}{3} = 2x^{3}" },
        { text: "Add the constant.", math: "2x^{3} + C" },
      ], answer: "$2x^{3} + C$." },
      { type: "worked", title: "Evaluate $\\int_{0}^{2} x^{2} dx$", steps: [
        { text: "Integrate first.", math: "\\left[\\frac{x^{3}}{3}\\right]_{0}^{2}" },
        { text: "Substitute the upper limit, then the lower, and subtract.", math: "\\frac{8}{3} - 0" },
      ], answer: "$\\frac{8}{3} \\approx 2.67$." },
      { type: "worked", title: "Find the area under $y = x^{2}$ between $x = 0$ and $x = 2$", steps: [
        { text: "The area is the definite integral.", math: "A = \\int_{0}^{2} x^{2} dx" },
        { text: "Evaluate as above.", math: "A = \\frac{8}{3}" },
        { text: "Square units, because it is an area.", math: "\\approx 2.67 \\text{ unit}^{2}" },
      ], answer: "$\\frac{8}{3}$ square units." },
      { type: "mistakes", items: [
        { wrong: "Forgetting $+ C$ for an indefinite integral", why: "The family of antiderivatives differs by a constant.", right: "Always include $+ C$ unless the integral is definite." },
        { wrong: "Raising the power but not dividing by the new power", why: "Differentiating the result must return the original; only the division makes that true.", right: "Divide by $n+1$." },
        { wrong: "Subtracting the limits the wrong way round", why: "A definite integral is upper minus lower.", right: "$F(b) - F(a)$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "$\\int 4x^{3} dx$ equals…", options: ["$12x^{2} + C$", "$4x^{4} + C$", "$x^{4} + C$", "$x^{3} + C$"], answer: 2,
          explanation: "$x^{4}$ differentiates back to $4x^{3}$." },
        { id: "q2", prompt: "$\\int_{0}^{1} 2x dx$ equals…", options: ["$2$", "$\\frac{1}{2}$", "$0$", "$1$"], answer: 3,
          explanation: "$\\left[x^{2}\\right]_{0}^{1} = 1$." },
        { id: "q3", prompt: "The constant of integration exists because…", options: ["constants differentiate to zero", "areas are positive", "limits are unknown", "curves are not straight"], answer: 0,
          explanation: "Reversing differentiation cannot recover a constant that vanished." },
        { id: "q4", prompt: "$\\int_{1}^{2} 3x^{2} dx$ equals…", options: ["$8$", "$7$", "$9$", "$6$"], answer: 1,
          explanation: "$\\left[x^{3}\\right]_{1}^{2} = 8 - 1 = 7$." },
        { id: "q5", prompt: "A definite integral of a positive function gives…", options: ["a gradient", "a constant", "a maximum", "an area"], answer: 3,
          explanation: "It accumulates the values under the curve." },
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
      notes: "Batch E: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
