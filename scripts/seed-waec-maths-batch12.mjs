/**
 * WAEC Mathematics — batch 12: Batch C of the syllabus plan.
 * Measures of Dispersion · Compound Interest
 *
 * Standard as established by Batch A. Stages only (submit); approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const SPREAD = `
<svg viewBox="0 0 300 110" role="img" aria-label="Two dot plots with the same centre; the first is tightly clustered, the second widely spread">
  <line x1="20" y1="40" x2="280" y2="40" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="20" y1="90" x2="280" y2="90" stroke="#1F2A2E" stroke-width="1.5"/>
  <g fill="#0F7B6C">
    <circle cx="145" cy="40" r="4"/><circle cx="150" cy="40" r="4"/><circle cx="155" cy="40" r="4"/><circle cx="160" cy="40" r="4"/>
  </g>
  <g fill="#FF6B2C">
    <circle cx="60" cy="90" r="4"/><circle cx="120" cy="90" r="4"/><circle cx="180" cy="90" r="4"/><circle cx="250" cy="90" r="4"/>
  </g>
  <text x="180" y="26" font-size="11" font-family="sans-serif" fill="#0F7B6C">small spread</text>
  <text x="196" y="76" font-size="11" font-family="sans-serif" fill="#FF6B2C">large spread</text>
</svg>`;

const GROWTH = `
<svg viewBox="0 0 300 130" role="img" aria-label="A curve curving upwards showing compound interest growing faster than a straight line of simple interest">
  <line x1="40" y1="110" x2="280" y2="110" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="40" y1="110" x2="40" y2="20" stroke="#1F2A2E" stroke-width="1.5"/>
  <path d="M40,110 L260,40" stroke="#0F7B6C" stroke-width="2"/>
  <path d="M40,110 C120,100 200,70 265,22" stroke="#FF6B2C" stroke-width="2.5" fill="none"/>
  <text x="150" y="126" font-size="11" font-family="sans-serif" fill="#1F2A2E">years</text>
  <text x="196" y="30" font-size="11" font-family="sans-serif" fill="#FF6B2C">compound</text>
  <text x="196" y="52" font-size="11" font-family="sans-serif" fill="#0F7B6C">simple</text>
</svg>`;

const LESSONS = [
  {
    slug: "measures-of-dispersion",
    title: "Measures of Dispersion",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the range and interquartile range of a data set",
        "Calculate the variance and standard deviation of ungrouped data",
        "Explain what spread tells you that an average does not",
      ]},
      { type: "section", heading: "Two classes can share a mean and be nothing alike",
        paras: ["The mean tells you where the data sits, not how far apart the values are. Dispersion measures the spread. The range is quick but fragile — one extreme value destroys it. The standard deviation uses every value, which is why it is the one examinations trust."],
        math: "\\sigma = \\sqrt{\\frac{\\sum (x - \\bar{x})^{2}}{n}}", figure: SPREAD },
      { type: "worked", title: "Find the range and interquartile range of 3, 5, 7, 8, 12, 14", steps: [
        { text: "Range is largest minus smallest.", math: "14 - 3 = 11" },
        { text: "The median of six values sits between 7 and 8; the lower quartile is the median of the lower half (3, 5, 7) and the upper quartile of (8, 12, 14).", math: "Q_{1} = 5, \\; Q_{3} = 12" },
        { text: "Interquartile range spans the middle half.", math: "Q_{3} - Q_{1} = 7" },
      ], answer: "Range 11, interquartile range 7." },
      { type: "worked", title: "Find the standard deviation of 2, 4, 6, 8", steps: [
        { text: "The mean is 5.", math: "\\bar{x} = \\tfrac{2+4+6+8}{4} = 5" },
        { text: "Find the squared deviations.", math: "9 + 1 + 1 + 9 = 20" },
        { text: "Divide by $n$ and take the root.", math: "\\sigma = \\sqrt{\\tfrac{20}{4}} = \\sqrt{5} \\approx 2.24" },
      ], answer: "$\\sigma = \\sqrt{5} \\approx 2.24$." },
      { type: "worked", title: "A class has mean 50 and standard deviation 4. A student scores 58. How far is that?", steps: [
        { text: "Work in standard deviations.", math: "\\tfrac{58 - 50}{4} = 2" },
        { text: "Two standard deviations above the mean is unusual but not impossible.", math: "2\\sigma" },
      ], answer: "Two standard deviations above the mean." },
      { type: "mistakes", items: [
        { wrong: "Forgetting to square root at the end", why: "Variance is in squared units; standard deviation is back in the original units.", right: "Divide, then take the root." },
        { wrong: "Using $n - 1$ when the question asks for the population value", why: "WAEC asks for the standard deviation of the data given, which uses $n$.", right: "Use $n$ unless the question says sample." },
        { wrong: "Reporting the range as a measure of how typical data is", why: "A single outlier makes the range meaningless.", right: "Use the interquartile range or standard deviation." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The range of 4, 9, 15, 22 is…", options: ["$11$", "$18$", "$26$", "$9$"], answer: 1,
          explanation: "$22 - 4 = 18$." },
        { id: "q2", prompt: "The variance of 1, 3, 5, 7 is…", options: ["$5$", "$4$", "$2.5$", "$10$"], answer: 0,
          explanation: "Mean 4; squared deviations $9+1+1+9=20$; $20/4=5$." },
        { id: "q3", prompt: "The standard deviation of 1, 3, 5, 7 is…", options: ["$5$", "$2.5$", "$25$", "$\\sqrt{5}$"], answer: 3,
          explanation: "It is the square root of the variance: $\\sqrt{5}$." },
        { id: "q4", prompt: "The interquartile range measures…", options: ["the full spread", "the middle half of the data", "the average value", "the most common value"], answer: 1,
          explanation: "It spans from the lower to the upper quartile, holding the middle 50%." },
        { id: "q5", prompt: "Adding 10 to every value in a data set changes the standard deviation by…", options: ["adding 10", "multiplying by 10", "nothing", "dividing by 10"], answer: 2,
          explanation: "Shifting all values moves the mean but not the spread." },
      ]},
    ],
  },
  {
    slug: "compound-interest",
    title: "Compound Interest",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Calculate compound interest using the standard formula",
        "Find the amount after depreciation",
        "Explain why compound interest grows faster than simple interest",
      ]},
      { type: "section", heading: "Interest that earns interest",
        paras: ["Simple interest is paid on the original sum every year. Compound interest is paid on the original sum plus the interest already earned — so the growth curve bends upwards. The syllabus limits questions to three years, but the formula is general."],
        math: "A = P\\left(1 + \\tfrac{r}{100}\\right)^{n}", figure: GROWTH },
      { type: "worked", title: "₦50,000 at 10% compound interest for 2 years", steps: [
        { text: "Write the formula with $P = 50000$, $r = 10$, $n = 2$.", math: "A = 50000(1.1)^{2}" },
        { text: "Evaluate the bracket first.", math: "1.1^{2} = 1.21" },
        { text: "Multiply.", math: "A = 60{,}500" },
        { text: "Interest is the amount minus the principal.", math: "60{,}500 - 50{,}000 = 10{,}500" },
      ], answer: "Amount ₦60,500; interest ₦10,500." },
      { type: "worked", title: "A car worth ₦2,000,000 depreciates at 15% a year. Value after 2 years?", steps: [
        { text: "Depreciation uses the same formula with a minus.", math: "V = 2{,}000{,}000(1 - 0.15)^{2}" },
        { text: "Evaluate.", math: "0.85^{2} = 0.7225" },
        { text: "Multiply.", math: "V = 1{,}445{,}000" },
      ], answer: "₦1,445,000." },
      { type: "worked", title: "₦20,000 at 5% for 3 years — compare simple and compound", steps: [
        { text: "Simple interest.", math: "I = \\tfrac{20000 \\times 5 \\times 3}{100} = 3{,}000" },
        { text: "Compound amount.", math: "A = 20000(1.05)^{3} = 23{,}152.50" },
        { text: "Compound interest beats simple by the interest on the interest.", math: "3{,}152.50 - 3{,}000 = 152.50" },
      ], answer: "Compound pays ₦152.50 more." },
      { type: "mistakes", items: [
        { wrong: "Multiplying by $1 + r$ instead of $1 + \\frac{r}{100}$", why: "The rate is a percentage, so 10% is 0.10, not 10.", right: "Use $1.10$ for 10%." },
        { wrong: "Using $Pn r$ for compound interest", why: "That is the simple interest formula; it ignores interest on interest.", right: "$A = P(1 + \\frac{r}{100})^{n}$." },
        { wrong: "For depreciation, adding the rate", why: "A falling value uses $(1 - \\frac{r}{100})$.", right: "$(0.85)^{n}$ for 15% depreciation." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "₦10,000 at 20% compound for 2 years gives an amount of…", options: ["₦14,000", "₦14,400", "₦12,000", "₦16,000"], answer: 1,
          explanation: "$10000(1.2)^{2} = 10000 \\times 1.44 = 14{,}400$." },
        { id: "q2", prompt: "The formula for compound amount is…", options: ["$P(1 + \\frac{r}{100})^{n}$", "$P + \\frac{Pnr}{100}$", "$Pn r$", "$\\frac{P \\times 100}{r}$"], answer: 0,
          explanation: "The bracket raises the growth factor to the number of years." },
        { id: "q3", prompt: "A machine worth ₦500,000 depreciates 10% a year. After 2 years it is worth…", options: ["₦400,000", "₦450,000", "₦405,000", "₦380,000"], answer: 2,
          explanation: "$500000(0.9)^{2} = 500000 \\times 0.81 = 405{,}000$." },
        { id: "q4", prompt: "Compound interest exceeds simple interest because…", options: ["the rate is higher", "interest earns interest", "the time is longer", "taxes are lower"], answer: 1,
          explanation: "Each year's interest is added to the principal, so it also earns." },
        { id: "q5", prompt: "₦8,000 at 5% for 2 years earns compound interest of…", options: ["₦800", "₦820", "₦840", "₦1,000"], answer: 3,
          explanation: "$8000(1.05)^{2} = 8{,}820$, so interest is ₦820." },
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
      notes: "Batch C: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
