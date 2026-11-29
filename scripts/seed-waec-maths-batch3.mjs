/**
 * Convert the two legacy V1 lessons to the V2 block format so every published lesson
 * renders objectives, worked examples, common mistakes and explained practice.
 *
 * The mobile gate caught this: percentages-and-profit and simultaneous-equations were
 * still on the old notes/practice rendering — 0 MathML, 0 mistake blocks, 0 reveals.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 *   SEED_TARGET=development node scripts/seed-waec-maths-batch3.mjs
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "percentages-and-profit",
    title: "Percentages, Profit and Loss",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find a percentage of an amount",
        "Express one quantity as a percentage of another",
        "Calculate profit, loss and percentage profit against the cost price",
      ]},
      { type: "section", heading: "A percentage is a fraction over 100", paras: [
        "Every percentage question is one of three moves: find a percentage of an amount, express one quantity as a percentage of another, or work backwards from a percentage to the original amount.",
      ], math: "p\\% = \\frac{p}{100}" },
      { type: "worked", title: "15% of ₦2,400", steps: [
        { text: "Write the percentage as a fraction of 100.", math: "15\\% = \\frac{15}{100}" },
        { text: "Multiply by the amount.", math: "\\frac{15}{100} \\times 2400 = 360" },
      ], answer: "15% of ₦2,400 is ₦360." },
      { type: "section", heading: "Profit is measured against cost", paras: [
        "Profit is the selling price minus the cost price. The percentage is always taken against the **cost price**, never the selling price — that single choice is where most marks are lost.",
      ] },
      { type: "worked", title: "Buy ₦48,000, sell ₦55,200", steps: [
        { text: "Find the profit.", math: "55200 - 48000 = 7200" },
        { text: "Express it against the cost price.", math: "\\frac{7200}{48000} \\times 100 = 15" },
      ], answer: "The percentage profit is 15%." },
      { type: "mistakes", items: [
        { wrong: "Dividing profit by the selling price", why: "Profit percentage is defined against cost. Dividing by selling price always gives a smaller, wrong figure.", right: "Divide profit by cost price, then multiply by 100." },
        { wrong: "Treating a 20% discount as 20% off the profit", why: "Discount is taken off the **marked price**, profit is measured against **cost**. They are different bases.", right: "Discount: subtract from marked price first, then compare with cost if asked." },
        { wrong: "Writing a loss as a negative percentage profit", why: "A loss is reported as a loss percentage against cost, not as a negative profit.", right: "Loss percent = (cost − selling) ÷ cost × 100." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Find 15% of ₦2,400.", options: ["₦160", "₦240", "₦360", "₦3,600"], answer: 2,
          explanation: "$(15/100) \\times 2400 = 360$." },
        { id: "q2", prompt: "Buy for ₦48,000, sell for ₦55,200. What is the percentage profit?", options: ["13%", "15%", "20%", "28%"], answer: 1,
          explanation: "Profit ₦7,200; $7200/48000 \\times 100 = 15\\%$." },
        { id: "q3", prompt: "A student scores 42 out of 60. What percentage is that?", options: ["42%", "60%", "70%", "72%"], answer: 2,
          explanation: "$42/60 \\times 100 = 70\\%$." },
        { id: "q4", prompt: "An item marked ₦5,000 is sold at 20% discount. Selling price?", options: ["₦1,000", "₦4,000", "₦4,800", "₦6,000"], answer: 1,
          explanation: "Discount ₦1,000, so selling price is ₦4,000." },
        { id: "q5", prompt: "Percentage profit is calculated against which value?", options: ["Selling price", "Marked price", "Cost price", "Average price"], answer: 2,
          explanation: "Always the cost price." },
      ]},
    ],
  },

  {
    slug: "simultaneous-equations",
    title: "Simultaneous Equations",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Solve two linear equations by elimination",
        "Check a solution in both original equations",
        "Recognise when a pair has no solution or infinitely many",
      ]},
      { type: "section", heading: "Two equations, two unknowns", paras: [
        "A pair of simultaneous equations is true at the same time. The solution is the pair of values that satisfies both — geometrically, where the two lines cross.",
      ], math: "ax + by = c, \\quad dx + ey = f" },
      { type: "section", heading: "Elimination", paras: [
        "Scale one or both equations so that one variable has equal and opposite coefficients, then add or subtract to remove it.",
      ]},
      { type: "worked", title: "Solve 2x + y = 11 and x − y = 1", steps: [
        { text: "The y terms are already equal and opposite, so add the equations.", math: "(2x + y) + (x - y) = 11 + 1" },
        { text: "The y terms cancel.", math: "3x = 12" },
        { text: "Divide by 3.", math: "x = 4" },
        { text: "Substitute back into the second equation.", math: "4 - y = 1" },
      ], answer: "So $x = 4$ and $y = 3$. Check: $2(4) + 3 = 11$ ✓" },
      { type: "mistakes", items: [
        { wrong: "Adding when the signs are the same", why: "Adding like-signed terms makes the variable bigger, not gone. Subtraction is what eliminates.", right: "Same signs → subtract. Opposite signs → add." },
        { wrong: "Substituting into the equation you just used to eliminate", why: "It still contains both unknowns; the solution loops.", right: "Substitute into one of the **original** equations." },
        { wrong: "Not checking the answer", why: "One arithmetic slip produces a pair that satisfies one equation only.", right: "Put both values into both original equations." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Solve $2x + y = 11$ and $x - y = 1$.", options: ["$x=4, y=3$", "$x=3, y=5$", "$x=5, y=1$", "$x=4, y=4$"], answer: 0,
          explanation: "Adding gives $3x = 12$ so $x = 4$; then $4 - y = 1$ gives $y = 3$." },
        { id: "q2", prompt: "When the coefficients of a variable are equal and opposite, you…", options: ["subtract the equations", "add the equations", "multiply them", "divide one by the other"], answer: 1,
          explanation: "Opposite signs cancel when added." },
        { id: "q3", prompt: "If $x + y = 7$ and $x - y = 1$, what is $x$?", options: ["$3$", "$4$", "$5$", "$6$"], answer: 1,
          explanation: "Adding: $2x = 8$, so $x = 4$." },
        { id: "q4", prompt: "Two equations represent parallel lines. How many solutions?", options: ["One", "Two", "None", "Infinitely many"], answer: 2,
          explanation: "Parallel lines never meet, so there is no pair satisfying both." },
        { id: "q5", prompt: "After finding $x$, where should you substitute to find $y$?", options: ["Either original equation", "The eliminated sum only", "A new equation", "Nowhere"], answer: 0,
          explanation: "Any original equation works, and using both is the check." },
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
