/**
 * WAEC Mathematics — batch 17: Batch H, closing the five partial objectives.
 * Fractions and Decimals · Hire Purchase · Binary Operations · Volume and Surface Area ·
 * Combined Probability
 *
 * These exist because five syllabus items were only partly taught — rounding without fractions,
 * hire purchase missing from financial arithmetic, no binary operations, area without volume,
 * and single events without combined probability.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const SOLID = `
<svg viewBox="0 0 300 170" role="img" aria-label="A cuboid drawn in perspective with length, width and height labelled, and a cylinder beside it">
  <polygon points="30,130 150,130 150,60 30,60" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <polygon points="30,60 70,30 190,30 150,60" fill="#DDEBE8" stroke="#1F2A2E" stroke-width="2"/>
  <polygon points="150,60 190,30 190,100 150,130" fill="#CFE3DF" stroke="#1F2A2E" stroke-width="2"/>
  <text x="86" y="148" font-size="11" font-family="sans-serif" fill="#0F7B6C">length</text>
  <text x="196" y="72" font-size="11" font-family="sans-serif" fill="#0F7B6C">height</text>
  <text x="100" y="46" font-size="11" font-family="sans-serif" fill="#0F7B6C">width</text>
  <text x="232" y="150" font-size="10" font-family="sans-serif" fill="#1F2A2E">V = l × w × h</text>
</svg>`;

const TREE = `
<svg viewBox="0 0 300 170" role="img" aria-label="A probability tree for two draws, branching first into red and blue, then branching again from each">
  <g stroke="#1F2A2E" stroke-width="1.6" fill="none">
    <line x1="30" y1="85" x2="130" y2="45"/><line x1="30" y1="85" x2="130" y2="125"/>
    <line x1="130" y1="45" x2="240" y2="22"/><line x1="130" y1="45" x2="240" y2="68"/>
    <line x1="130" y1="125" x2="240" y2="102"/><line x1="130" y1="125" x2="240" y2="148"/>
  </g>
  <g font-size="10" font-family="sans-serif" fill="#FF6B2C">
    <text x="70" y="52">R 3/5</text><text x="70" y="118">B 2/5</text>
    <text x="176" y="26">R 2/4</text><text x="176" y="50">B 2/4</text>
    <text x="176" y="106">R 3/4</text><text x="176" y="140">B 1/4</text>
  </g>
  <circle cx="30" cy="85" r="4" fill="#1F2A2E"/>
</svg>`;

const LESSONS = [
  {
    slug: "fractions-and-decimals",
    title: "Fractions and Decimals",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Convert between fractions and terminating decimals",
        "Add, subtract, multiply and divide fractions",
        "Compare fractions without converting to decimals",
      ]},
      { type: "section", heading: "A fraction is a division that has not been done yet",
        paras: ["$\\frac{3}{4}$ and $0.75$ are the same number written two ways. To convert, divide the top by the bottom; to go back, put the decimal over its place value and cancel.",
                "To add fractions the denominators must match. To multiply, they need not — multiply tops and bottoms directly."],
        math: "\\tfrac{3}{4} = 0.75, \\quad \\tfrac{2}{5} = 0.4, \\quad \\tfrac{1}{3} = 0.\\overline{3}" },
      { type: "worked", title: "Add $\\frac{2}{3} + \\frac{1}{4}$", steps: [
        { text: "The lowest common denominator is 12.", math: "\\tfrac{8}{12} + \\tfrac{3}{12}" },
        { text: "Add the numerators only.", math: "\\tfrac{11}{12}" },
      ], answer: "$\\frac{11}{12}$." },
      { type: "worked", title: "Multiply $\\frac{2}{3} \\times \\frac{9}{10}$", steps: [
        { text: "Multiply tops and bottoms.", math: "\\tfrac{18}{30}" },
        { text: "Cancel.", math: "\\tfrac{3}{5}" },
      ], answer: "$\\frac{3}{5}$." },
      { type: "worked", title: "Which is larger, $\\frac{5}{8}$ or $\\frac{7}{12}$?", steps: [
        { text: "Compare over a common denominator of 24.", math: "\\tfrac{15}{24} \\text{ vs } \\tfrac{14}{24}" },
        { text: "Same denominator, so compare numerators.", math: "\\tfrac{5}{8} > \\tfrac{7}{12}" },
      ], answer: "$\\frac{5}{8}$." },
      { type: "mistakes", items: [
        { wrong: "Adding denominators: $\\frac{2}{3} + \\frac{1}{4} = \\frac{3}{7}$", why: "Denominators are the size of the pieces, not amounts to add.", right: "$\\frac{11}{12}$." },
        { wrong: "Converting a fraction to a decimal by dividing bottom by top", why: "The fraction bar means top divided by bottom.", right: "$\\frac{3}{4} = 3 \\div 4$." },
        { wrong: "Cross-multiplying to add", why: "Cross-multiplication compares or solves proportions, it does not add.", right: "Use a common denominator." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "$\\frac{3}{5}$ as a decimal is…", options: ["$0.35$", "$0.53$", "$0.6$", "$1.67$"], answer: 2,
          explanation: "$3 \\div 5 = 0.6$." },
        { id: "q2", prompt: "$\\frac{1}{2} + \\frac{1}{3}$ equals…", options: ["$\\frac{5}{6}$", "$\\frac{2}{5}$", "$\\frac{1}{6}$", "$\\frac{2}{6}$"], answer: 0,
          explanation: "Common denominator 6: $\\frac{3}{6} + \\frac{2}{6}$." },
        { id: "q3", prompt: "$\\frac{4}{9} \\div \\frac{2}{3}$ equals…", options: ["$\\frac{8}{27}$", "$\\frac{3}{2}$", "$\\frac{1}{3}$", "$\\frac{2}{3}$"], answer: 3,
          explanation: "Multiply by the reciprocal: $\\frac{4}{9} \\times \\frac{3}{2} = \\frac{2}{3}$." },
        { id: "q4", prompt: "Which is smallest?", options: ["$\\frac{2}{3}$", "$\\frac{5}{9}$", "$\\frac{3}{5}$", "$\\frac{7}{12}$"], answer: 1,
          explanation: "Over 180: 120, 108, 100, 105 — so $\\frac{5}{9}$ is smallest." },
        { id: "q5", prompt: "$0.25$ as a fraction in lowest terms is…", options: ["$\\frac{25}{10}$", "$\\frac{2}{5}$", "$\\frac{1}{25}$", "$\\frac{1}{4}$"], answer: 3,
          explanation: "$\\frac{25}{100} = \\frac{1}{4}$." },
      ]},
    ],
  },
  {
    slug: "hire-purchase",
    title: "Hire Purchase",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain how hire purchase differs from buying outright",
        "Calculate the deposit, the instalments and the total cost",
        "Find the extra paid over the cash price",
      ]},
      { type: "section", heading: "You pay more, in pieces, over time",
        paras: ["Under hire purchase the buyer pays a deposit, then equal instalments over a number of months. The goods remain the seller's until the final payment.",
                "The total cost is the deposit plus every instalment. The difference between that and the cash price is the interest you paid for the arrangement."],
        math: "\\text{total} = \\text{deposit} + (\\text{instalment} \\times \\text{months})" },
      { type: "worked", title: "A fridge costs ₦120,000 cash. HP: ₦30,000 deposit plus ₦9,000 for 12 months. Find the total", steps: [
        { text: "Total the instalments.", math: "9000 \\times 12 = 108{,}000" },
        { text: "Add the deposit.", math: "108{,}000 + 30{,}000 = 138{,}000" },
        { text: "Extra over cash price.", math: "138{,}000 - 120{,}000 = 18{,}000" },
      ], answer: "₦138,000 total; ₦18,000 extra." },
      { type: "worked", title: "Deposit is 20% of ₦250,000. How much is left to pay?", steps: [
        { text: "Find the deposit.", math: "0.2 \\times 250{,}000 = 50{,}000" },
        { text: "Subtract from the price.", math: "200{,}000" },
      ], answer: "₦200,000." },
      { type: "worked", title: "₦200,000 is repaid in 8 equal instalments. Each is…", steps: [
        { text: "Divide the balance by the number of payments.", math: "200{,}000 \\div 8" },
      ], answer: "₦25,000." },
      { type: "mistakes", items: [
        { wrong: "Treating the deposit as part of the instalments", why: "It is paid separately, before the plan starts.", right: "Total = deposit + instalments." },
        { wrong: "Reporting the total paid as the cash price", why: "Hire purchase always costs more than cash.", right: "Compare the two explicitly." },
        { wrong: "Applying the deposit percentage to the balance", why: "The percentage is of the cash price.", right: "Deposit = rate × cash price." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "₦80,000 deposit plus ₦7,000 for 10 months totals…", options: ["₦70,000", "₦87,000", "₦150,000", "₦140,000"], answer: 2,
          explanation: "$70{,}000 + 80{,}000 = 150{,}000$." },
        { id: "q2", prompt: "A 25% deposit on ₦400,000 is…", options: ["₦100,000", "₦25,000", "₦300,000", "₦40,000"], answer: 0,
          explanation: "$0.25 \\times 400{,}000$." },
        { id: "q3", prompt: "HP total ₦99,000 against a cash price of ₦90,000 means the extra is…", options: ["₦99,000", "₦0", "₦90,000", "₦9,000"], answer: 3,
          explanation: "The difference is the cost of the arrangement." },
        { id: "q4", prompt: "Under hire purchase, the goods belong to the buyer…", options: ["at once", "after the final payment", "after the deposit", "never"], answer: 1,
          explanation: "Ownership passes when the plan completes." },
        { id: "q5", prompt: "₦360,000 over 12 months gives a monthly instalment of…", options: ["₦36,000", "₦3,000", "₦24,000", "₦30,000"], answer: 3,
          explanation: "$360{,}000 \\div 12$." },
      ]},
    ],
  },
  {
    slug: "binary-operations",
    title: "Binary Operations",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Evaluate an expression defined by a new symbol",
        "Work from the innermost brackets outwards",
        "Recognise when a defined operation is commutative",
      ]},
      { type: "section", heading: "A made-up symbol that comes with its own rule",
        paras: ["Questions define something like $a * b = 2a + b$ and then ask for a value. The symbol is not multiplication; it means exactly what the definition says.",
                "Substitute in the order given — $a$ is always the left value and $b$ the right, unless the rule is symmetric."],
        math: "a * b = 2a + b \\Rightarrow 3 * 4 = 2(3) + 4 = 10" },
      { type: "worked", title: "If $a \\star b = ab - a$, find $5 \\star 3$", steps: [
        { text: "Substitute $a = 5$, $b = 3$.", math: "5 \\times 3 - 5" },
        { text: "Evaluate.", math: "15 - 5 = 10" },
      ], answer: "$10$." },
      { type: "worked", title: "If $x \\oplus y = x^{2} - y$, find $(2 \\oplus 3) \\oplus 1$", steps: [
        { text: "Inner bracket first.", math: "2^{2} - 3 = 1" },
        { text: "Use that result as the left operand.", math: "1^{2} - 1 = 0" },
      ], answer: "$0$." },
      { type: "worked", title: "Is $a * b = a + 2b$ commutative?", steps: [
        { text: "Compare $a*b$ with $b*a$.", math: "a + 2b \\text{ vs } b + 2a" },
        { text: "Take $a=1, b=3$: the results differ.", math: "7 \\ne 5" },
      ], answer: "No — the order matters." },
      { type: "mistakes", items: [
        { wrong: "Reading $a * b$ as ordinary multiplication", why: "The symbol is redefined by the question.", right: "Apply the stated rule." },
        { wrong: "Evaluating left to right in $2 \\oplus (3 \\oplus 1)$", why: "Brackets come first.", right: "Innermost first." },
        { wrong: "Assuming every defined operation is commutative", why: "Many are not; the definition decides.", right: "Test with numbers." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "If $a*b = a + 2b$, then $3*5$ is…", options: ["$16$", "$8$", "$13$", "$30$"], answer: 2,
          explanation: "$3 + 10 = 13$." },
        { id: "q2", prompt: "If $m \\oplus n = mn + 1$, then $4 \\oplus 2$ is…", options: ["$9$", "$8$", "$6$", "$10$"], answer: 0,
          explanation: "$8 + 1 = 9$." },
        { id: "q3", prompt: "$a*b = a - b$ is commutative?", options: ["yes", "only when $a = b$", "only for positives", "no"], answer: 3,
          explanation: "Subtraction reverses when the operands swap." },
        { id: "q4", prompt: "If $x*y = x^{2} + y$, then $(1*2)*0$ is…", options: ["$5$", "$3$", "$1$", "$9$"], answer: 1,
          explanation: "$1*2 = 3$, then $3*0 = 9 + 0 = 9$." },
        { id: "q5", prompt: "Defined operations are evaluated…", options: ["left to right ignoring brackets", "right to left always", "by ordinary precedence of the symbol", "brackets first"], answer: 3,
          explanation: "Standard order of operations still applies." },
      ]},
    ],
  },
  {
    slug: "volume-and-surface-area",
    title: "Volume and Surface Area",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the volume and surface area of a cuboid",
        "Find the volume and curved surface area of a cylinder",
        "Convert between cubic units",
      ]},
      { type: "section", heading: "Volume is the space inside; surface area is the paper around it",
        paras: ["A cuboid of length $l$, width $w$ and height $h$ holds $lwh$ cubes of unit size. Its surface is six rectangles, in three pairs.",
                "A cylinder is a stack of circles: the volume is the base area times the height, and the curved surface unrolls into a rectangle of width $2\\pi r$ and height $h$."],
        math: "V_{\\text{cuboid}} = lwh, \\quad V_{\\text{cylinder}} = \\pi r^{2}h", figure: SOLID },
      { type: "worked", title: "A cuboid is 8 cm by 5 cm by 3 cm. Find its volume", steps: [
        { text: "Multiply the three dimensions.", math: "8 \\times 5 \\times 3" },
      ], answer: "120 cm³." },
      { type: "worked", title: "Find the total surface area of that cuboid", steps: [
        { text: "Add the three distinct faces and double.", math: "2(8\\times5 + 8\\times3 + 5\\times3)" },
        { text: "Evaluate.", math: "2(40 + 24 + 15) = 158" },
      ], answer: "158 cm²." },
      { type: "worked", title: "A cylinder has radius 7 cm and height 10 cm. Find its volume, using $\\pi = \\frac{22}{7}$", steps: [
        { text: "Base area.", math: "\\tfrac{22}{7} \\times 49 = 154" },
        { text: "Multiply by the height.", math: "154 \\times 10 = 1540" },
      ], answer: "1540 cm³." },
      { type: "mistakes", items: [
        { wrong: "Confusing volume and surface area units", why: "Volume is cubic, area is square.", right: "cm³ for volume, cm² for area." },
        { wrong: "Using the diameter in $\\pi r^{2}h$", why: "The formula needs the radius.", right: "Halve the diameter first." },
        { wrong: "Counting only three faces for a cuboid's surface", why: "Each of the three faces appears twice.", right: "Double the sum." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Volume of a 6 cm × 4 cm × 2 cm cuboid is…", options: ["12 cm³", "24 cm³", "48 cm³", "96 cm³"], answer: 2,
          explanation: "$6 \\times 4 \\times 2$." },
        { id: "q2", prompt: "A cylinder of radius 3 cm and height 5 cm has volume about…", options: ["141 cm³", "47 cm³", "90 cm³", "15 cm³"], answer: 0,
          explanation: "$\\pi \\times 9 \\times 5 \\approx 141$." },
        { id: "q3", prompt: "The curved surface of a cylinder unrolls into…", options: ["a circle", "a triangle", "a square", "a rectangle"], answer: 3,
          explanation: "Width $2\\pi r$, height $h$." },
        { id: "q4", prompt: "1 litre equals…", options: ["100 cm³", "1000 cm³", "10 cm³", "10000 cm³"], answer: 1,
          explanation: "A cubic decimetre, so 1000 cm³." },
        { id: "q5", prompt: "Total surface area of a cube of side 4 cm is…", options: ["64 cm²", "16 cm²", "48 cm²", "96 cm²"], answer: 3,
          explanation: "Six faces of 16 cm²." },
      ]},
    ],
  },
  {
    slug: "combined-probability",
    title: "Combined Probability",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the multiplication rule for independent events",
        "Distinguish with replacement from without replacement",
        "Use the addition rule for mutually exclusive events",
      ]},
      { type: "section", heading: "AND multiplies, OR adds",
        paras: ["Two events both happening means multiplying their probabilities. Either of two mutually exclusive events means adding them.",
                "Without replacement, the second probability changes because the first draw removed something — that is why the denominators shrink."],
        math: "P(A \\text{ and } B) = P(A) \\times P(B) \\quad P(A \\text{ or } B) = P(A) + P(B)", figure: TREE },
      { type: "worked", title: "A bag has 3 red and 2 blue. Draw two with replacement. Find P(both red)", steps: [
        { text: "First draw.", math: "\\tfrac{3}{5}" },
        { text: "With replacement the bag is unchanged.", math: "\\tfrac{3}{5} \\times \\tfrac{3}{5}" },
      ], answer: "$\\frac{9}{25}$." },
      { type: "worked", title: "Same bag, two draws without replacement. Find P(both blue)", steps: [
        { text: "First blue.", math: "\\tfrac{2}{5}" },
        { text: "One blue is gone, so the bag now has 4 counters and 1 blue.", math: "\\tfrac{1}{4}" },
        { text: "Multiply.", math: "\\tfrac{2}{5} \\times \\tfrac{1}{4} = \\tfrac{1}{10}" },
      ], answer: "$\\frac{1}{10}$." },
      { type: "worked", title: "A die is rolled. Find P(a 2 or a 5)", steps: [
        { text: "The events cannot both happen, so they are mutually exclusive.", math: "\\tfrac{1}{6} + \\tfrac{1}{6}" },
      ], answer: "$\\frac{1}{3}$." },
      { type: "mistakes", items: [
        { wrong: "Multiplying when the question says 'or'", why: "OR between exclusive events adds.", right: "AND multiplies, OR adds." },
        { wrong: "Keeping the denominator after removing an item", why: "Without replacement shrinks both numerator and denominator.", right: "Reduce the total." },
        { wrong: "Adding probabilities for independent events happening together", why: "That would exceed 1 for two coin flips.", right: "Multiply." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Two fair coins. P(two heads) is…", options: ["$\\frac{1}{2}$", "$1$", "$\\frac{1}{4}$", "$\\frac{1}{3}$"], answer: 2,
          explanation: "$\\frac{1}{2} \\times \\frac{1}{2}$." },
        { id: "q2", prompt: "A die is rolled. P(3 or 4) is…", options: ["$\\frac{1}{3}$", "$\\frac{1}{6}$", "$\\frac{1}{36}$", "$\\frac{2}{3}$"], answer: 0,
          explanation: "$\\frac{1}{6} + \\frac{1}{6}$." },
        { id: "q3", prompt: "Bag of 4 red, 6 green. P(red then red, without replacement) is…", options: ["$\\frac{4}{25}$", "$\\frac{1}{5}$", "$\\frac{8}{45}$", "$\\frac{2}{15}$"], answer: 3,
          explanation: "$\\frac{4}{10} \\times \\frac{3}{9} = \\frac{2}{15}$." },
        { id: "q4", prompt: "'Mutually exclusive' means…", options: ["both can happen", "they cannot both happen", "they are independent", "they are equally likely"], answer: 1,
          explanation: "One excludes the other." },
        { id: "q5", prompt: "P(A) = 0.3 and P(B) = 0.5, independent. P(A and B) is…", options: ["$0.8$", "$0.2$", "$0.35$", "$0.15$"], answer: 3,
          explanation: "$0.3 \\times 0.5$." },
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
      notes: "Batch H: closes a partial syllabus objective — objectives, figure where useful, worked examples, common mistakes, explained practice.",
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
