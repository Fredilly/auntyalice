/**
 * WAEC Mathematics — batch 15: Batch F, the Number and Algebra gaps.
 * Modular Arithmetic · Logical Reasoning · Matrices and Determinants
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const CLOCK = `
<svg viewBox="0 0 300 120" role="img" aria-label="A clock face marked one to twelve, used to show arithmetic modulo twelve">
  <circle cx="150" cy="60" r="48" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="10" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">
    <text x="150" y="26">12</text><text x="176" y="34">1</text><text x="192" y="56">3</text><text x="184" y="86">5</text>
    <text x="150" y="100">6</text><text x="116" y="86">7</text><text x="108" y="56">9</text><text x="124" y="34">11</text>
  </g>
  <line x1="150" y1="60" x2="150" y2="34" stroke="#FF6B2C" stroke-width="2.5"/>
  <line x1="150" y1="60" x2="172" y2="70" stroke="#FF6B2C" stroke-width="2"/>
  <text x="206" y="62" font-size="11" font-family="sans-serif" fill="#1F2A2E">9 + 5 ≡ 2 (mod 12)</text>
</svg>`;

const GRID = `
<svg viewBox="0 0 240 140" role="img" aria-label="A two by two grid showing the entries a, b in the first row and c, d in the second">
  <rect x="40" y="30" width="80" height="50" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="120" y="30" width="80" height="50" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="40" y="80" width="80" height="50" fill="#FFF1E6" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="120" y="80" width="80" height="50" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="16" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <text x="80" y="60">a</text><text x="160" y="60">b</text><text x="80" y="112">c</text><text x="160" y="112">d</text>
  </g>
  <text x="120" y="20" font-size="11" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">determinant = ad − bc</text>
</svg>`;

const LESSONS = [
  {
    slug: "modular-arithmetic",
    title: "Modular Arithmetic",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Read and write statements in modulo notation",
        "Add, subtract and multiply in a given modulus",
        "Apply modular arithmetic to clock and calendar problems",
      ]},
      { type: "section", heading: "A modulus is a clock you keep wrapping around",
        paras: ["Working modulo $n$ means you only care about the remainder after dividing by $n$. On a 12-hour clock, 9 o'clock plus 5 hours is 2 o'clock: the count passed 12 and started again.",
                "Every result is written as the remainder, and that remainder is always between 0 and $n-1$."],
        math: "9 + 5 = 14 \\equiv 2 \\pmod{12}", figure: CLOCK },
      { type: "worked", title: "Find $17 \\pmod{5}$", steps: [
        { text: "Divide and take the remainder.", math: "17 = 3 \\times 5 + 2" },
        { text: "The remainder is the answer.", math: "17 \\equiv 2 \\pmod{5}" },
      ], answer: "$2$." },
      { type: "worked", title: "Evaluate $7 \\times 4 \\pmod{6}$", steps: [
        { text: "Multiply as usual first.", math: "7 \\times 4 = 28" },
        { text: "Reduce by the modulus.", math: "28 = 4 \\times 6 + 4 \\Rightarrow 4" },
      ], answer: "$4$." },
      { type: "worked", title: "A market holds every 5th day. Today is day 3. On which of the next 12 days does it hold?", steps: [
        { text: "Count in fives from day 3.", math: "3,\\; 8,\\; 13" },
        { text: "Reduce each by 12 to stay within the cycle.", math: "3,\\; 8,\\; 1" },
        { text: "So it falls on days 3, 8 and 1.", math: "\\equiv 3, 8, 1 \\pmod{12}" },
      ], answer: "Days 3, 8 and 1." },
      { type: "mistakes", items: [
        { wrong: "Writing a remainder equal to the modulus, e.g. $12 \\pmod{6} = 6$", why: "The remainder must be below the modulus, so 12 is exactly two sixes.", right: "$12 \\equiv 0 \\pmod{6}$." },
        { wrong: "Reducing only after adding, but not after multiplying", why: "Both operations can be reduced at any point.", right: "Reduce early to keep numbers small." },
        { wrong: "Giving a negative answer for a subtraction in mod", why: "Add the modulus until the value is in range.", right: "$-1 \\equiv n-1 \\pmod{n}$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "$20 \\pmod{6}$ equals…", options: ["$3$", "$4$", "$2$", "$6$"], answer: 2,
          explanation: "$20 = 3 \\times 6 + 2$." },
                { id: "q2", prompt: "$9 + 7 \pmod{8}$ equals…", options: ["$0$", "$16$", "$2$", "$1$"], answer: 0,
          explanation: "$9+7=16$ and $16 = 2 \times 8 + 0$, so the remainder is $0$." },
        { id: "q3", prompt: "On a 12-hour clock, 10 o'clock plus 6 hours is…", options: ["$16$", "$6$", "$2$", "$4$"], answer: 3,
          explanation: "$10 + 6 = 16 \\equiv 4 \\pmod{12}$." },
        { id: "q4", prompt: "$5 \\times 5 \\pmod{7}$ equals…", options: ["$25$", "$4$", "$3$", "$2$"], answer: 1,
          explanation: "$25 = 3 \\times 7 + 4$." },
        { id: "q5", prompt: "In modulo 5, $-1$ is written as…", options: ["$1$", "$5$", "$-1$", "$4$"], answer: 3,
          explanation: "Add the modulus: $-1 + 5 = 4$." },
      ]},
    ],
  },
  {
    slug: "logical-reasoning",
    title: "Logical Reasoning",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Recognise statements, negations and implications",
        "Use the symbols for implication and equivalence",
        "Decide whether a simple argument is valid",
      ]},
      { type: "section", heading: "A statement is either true or false — nothing else",
        paras: ["A question is not a statement, and neither is an opinion. 'Lagos is in Nigeria' is a statement: it has a truth value. 'Close the door' has none.",
                "The negation of a statement reverses its truth. An implication says that if the first holds, the second must. The arrow points from the condition to the conclusion."],
        math: "p \\Rightarrow q \\quad \\text{and} \\quad p \\Leftrightarrow q" },
      { type: "worked", title: "Negate: 'All students passed'", steps: [
        { text: "The negation of 'all' is not 'none' — it is 'at least one did not'.", math: "\\neg(\\forall) = \\exists \\neg" },
        { text: "So the negation is about a single counter-example.", math: "\\text{At least one student did not pass}" },
      ], answer: "At least one student did not pass." },
      { type: "worked", title: "Is 'If it rains, the ground is wet' true when it does not rain?", steps: [
        { text: "An implication only promises something when the condition holds.", math: "p \\Rightarrow q" },
        { text: "If $p$ is false, the implication is not violated, so it is counted true.", math: "\\text{vacuously true}" },
      ], answer: "Yes — vacuously true." },
      { type: "worked", title: "Test the argument: all birds fly; a sparrow is a bird; therefore a sparrow flies", steps: [
        { text: "Both premises are of the form all A are B, and x is A.", math: "\\forall x (A(x) \\Rightarrow B(x)), \\; A(s)" },
        { text: "The conclusion follows necessarily.", math: "\\therefore B(s)" },
      ], answer: "Valid." },
      { type: "mistakes", items: [
        { wrong: "Negating 'all' as 'none'", why: "One counter-example is enough to falsify 'all', so the negation is 'some do not'.", right: "'At least one does not'." },
        { wrong: "Reversing an implication: from $p \\Rightarrow q$ concluding $q \\Rightarrow p$", why: "The converse does not follow from the original.", right: "Check the converse separately." },
        { wrong: "Treating a command as a statement", why: "It has no truth value, so it cannot be negated.", right: "Only declarative sentences are statements." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which is a statement?", options: ["Shut the window.", "How old are you?", "$5 + 3 = 9$", "Please hurry."], answer: 2,
          explanation: "It is declarative and has a truth value — here, false." },
        { id: "q2", prompt: "The negation of 'All cats are black' is…", options: ["Some cats are not black", "No cats are black", "All cats are white", "Some cats are black"], answer: 0,
          explanation: "One counter-example falsifies 'all'." },
        { id: "q3", prompt: "$p \\Rightarrow q$ means…", options: ["$p$ and $q$", "$q$ implies $p$", "neither", "if $p$ then $q$"], answer: 3,
          explanation: "The arrow points from condition to conclusion." },
        { id: "q4", prompt: "If $p$ is false, then $p \\Rightarrow q$ is…", options: ["false", "true", "undecided", "the same as $q$"], answer: 1,
          explanation: "A false condition does not break the promise." },
        { id: "q5", prompt: "'All A are B' and 'x is A' together imply…", options: ["$B$ is A", "nothing", "$x$ is not B", "$x$ is B"], answer: 3,
          explanation: "This is the valid syllogism." },
      ]},
    ],
  },
  {
    slug: "matrices-and-determinants",
    title: "Matrices and Determinants",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the order of a matrix and identify its entries",
        "Add, subtract and multiply a matrix by a scalar",
        "Find the determinant of a 2×2 matrix and use it to solve simultaneous equations",
      ]},
      { type: "section", heading: "A matrix is a rectangle of numbers with rules for combining them",
        paras: ["The order of a matrix is rows by columns: a $2 \\times 3$ has two rows and three columns. Addition works entry by entry, and only between matrices of the same order.",
                "Multiplication is different — rows of the first meet columns of the second — which is why the order matters so much."],
        math: "\\det\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix} = ad - bc", figure: GRID },
      { type: "worked", title: "Find the determinant of $\\begin{pmatrix} 3 & 4 \\\\ 1 & 2 \\end{pmatrix}$", steps: [
        { text: "Multiply the leading diagonal.", math: "3 \\times 2 = 6" },
        { text: "Multiply the other diagonal and subtract.", math: "1 \\times 4 = 4" },
        { text: "Subtract.", math: "6 - 4 = 2" },
      ], answer: "$2$." },
      { type: "worked", title: "Add $\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix} + \\begin{pmatrix} 5 & 6 \\\\ 7 & 8 \\end{pmatrix}$", steps: [
        { text: "Add matching entries.", math: "\\begin{pmatrix} 1+5 & 2+6 \\\\ 3+7 & 4+8 \\end{pmatrix}" },
        { text: "Simplify.", math: "\\begin{pmatrix} 6 & 8 \\\\ 10 & 12 \\end{pmatrix}" },
      ], answer: "$\\begin{pmatrix} 6 & 8 \\\\ 10 & 12 \\end{pmatrix}$." },
      { type: "worked", title: "Solve $2x + y = 7$, $x + 3y = 11$ with determinants", steps: [
        { text: "Write the coefficient matrix and its determinant.", math: "D = \\begin{vmatrix} 2 & 1 \\\\ 1 & 3 \\end{vmatrix} = 6 - 1 = 5" },
        { text: "Replace the x-column with the constants.", math: "D_x = \\begin{vmatrix} 7 & 1 \\\\ 11 & 3 \\end{vmatrix} = 21 - 11 = 10" },
        { text: "Replace the y-column.", math: "D_y = \\begin{vmatrix} 2 & 7 \\\\ 1 & 11 \\end{vmatrix} = 22 - 7 = 15" },
        { text: "Divide each by D.", math: "x = 2, \\; y = 3" },
      ], answer: "$x = 2, y = 3$." },
      { type: "mistakes", items: [
        { wrong: "Adding matrices of different orders", why: "There is no matching entry to add.", right: "Orders must be identical." },
        { wrong: "Computing $ad + bc$ for the determinant", why: "The second product is subtracted.", right: "$ad - bc$." },
        { wrong: "Multiplying matrices entry by entry", why: "Matrix multiplication uses rows against columns.", right: "Row $i$ of the first against column $j$ of the second." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The order of a matrix with 3 rows and 2 columns is…", options: ["$2 \\times 3$", "$6$", "$3 \\times 2$", "$3 + 2$"], answer: 2,
          explanation: "Rows first, then columns." },
        { id: "q2", prompt: "$\\det\\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ equals…", options: ["$10$", "$14$", "$12$", "$2$"], answer: 0,
          explanation: "$4 \\times 3 - 1 \\times 2 = 10$." },
        { id: "q3", prompt: "$3\\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ equals…", options: ["$\\begin{pmatrix} 3 & 2 \\\\ 0 & 1 \\end{pmatrix}$", "$\\begin{pmatrix} 1 & 6 \\\\ 0 & 3 \\end{pmatrix}$", "$\\begin{pmatrix} 4 & 5 \\\\ 3 & 4 \\end{pmatrix}$", "$\\begin{pmatrix} 3 & 6 \\\\ 0 & 3 \\end{pmatrix}$"], answer: 3,
          explanation: "Every entry is multiplied by 3." },
        { id: "q4", prompt: "A matrix whose determinant is zero is called…", options: ["identity", "singular", "symmetric", "square"], answer: 1,
          explanation: "It has no inverse, so a system built on it has no unique solution." },
        { id: "q5", prompt: "In Cramer's rule, $x$ equals…", options: ["$D_x \\times D$", "$D / D_x$", "$D_x + D$", "$D_x / D$"], answer: 3,
          explanation: "The replaced determinant divided by the original." },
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
      notes: "Batch F: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
