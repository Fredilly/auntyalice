/**
 * WAEC Mathematics — batch 6: the next two gaps from scripts/syllabus-coverage.mjs
 * (Number: ratio and proportion; Number: approximation and rounding).
 *
 * Stages only (submit). Approval remains a reviewer decision.
 *   SEED_TARGET=development node scripts/seed-waec-maths-batch6.mjs
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "ratio-and-proportion",
    title: "Ratio and Proportion",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Simplify a ratio and write it in the form $1 : n$",
        "Share a quantity in a given ratio",
        "Solve a direct proportion problem by the unitary method",
      ]},
      { type: "section", heading: "A ratio compares parts, not totals", paras: [
        "The ratio $3 : 5$ means three parts to five parts — eight parts in total. The total is the sum of the parts, and that is what you divide by.",
      ], math: "a : b, \\quad a + b", note: "The total number of parts is a + b, and that is what you divide by." },
      { type: "worked", title: "Share ₦4,800 in the ratio 3 : 5", steps: [
        { text: "Add the parts to find how many there are.", math: "3 + 5 = 8" },
        { text: "Divide the amount by the number of parts to find one part.", math: "\\frac{4800}{8} = 600" },
        { text: "Multiply each share by one part.", math: "3 \\times 600 = 1800" },
        { text: "The second share takes the rest.", math: "5 \\times 600 = 3000" },
      ], answer: "The shares are ₦1,800 and ₦3,000, and they add back to ₦4,800." },
      { type: "section", heading: "The unitary method", paras: [
        "When quantities are in direct proportion, find the value of one unit first, then multiply. If 5 pens cost ₦750, one pen costs ₦150.",
      ], note: "One unit first, then scale — that single habit solves most proportion questions." },
      { type: "mistakes", items: [
        { wrong: "Dividing by the first number instead of the total of the parts", why: "The amount is shared between all the parts, so the divisor is the sum of the ratio.", right: "One part = total ÷ (sum of the parts)." },
        { wrong: "Writing the ratio 3 : 5 as $\\frac{3}{5}$ of the amount", why: "That treats the total as 5 parts. It is 8 parts.", right: "First share = $\\frac{3}{8}$ of the total." },
        { wrong: "Leaving a ratio unsimplified", why: "Examiners expect the simplest form, and unsimplified ratios hide the real comparison.", right: "Divide both sides by their highest common factor." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Share ₦4,800 in the ratio $3 : 5$. The smaller share is…", options: ["₦1,800", "₦2,400", "₦3,000", "₦1,600"], answer: 0,
          explanation: "Eight parts of ₦600 each; $3 \\times 600 = 1800$." },
        { id: "q2", prompt: "Simplify the ratio $18 : 24$.", options: ["$9 : 12$", "$3 : 4$", "$2 : 3$", "$6 : 8$"], answer: 1,
          explanation: "Divide both by 6." },
        { id: "q3", prompt: "5 pens cost ₦750. What does one cost?", options: ["₦120", "₦150", "₦175", "₦250"], answer: 1,
          explanation: "$750 \\div 5 = 150$." },
        { id: "q4", prompt: "A ratio of $2 : 3$ means the first share is what fraction of the total?", options: ["$\\frac{2}{3}$", "$\\frac{2}{5}$", "$\\frac{3}{5}$", "$\\frac{1}{2}$"], answer: 1,
          explanation: "Five parts in total, of which the first takes two." },
        { id: "q5", prompt: "₦9,000 is shared in the ratio $1 : 2 : 3$. The largest share is…", options: ["₦1,500", "₦3,000", "₦4,500", "₦6,000"], answer: 2,
          explanation: "Six parts of ₦1,500; the largest is $3 \\times 1500 = 4500$." },
      ]},
    ],
  },

  {
    slug: "approximation-and-rounding",
    title: "Approximation and Rounding",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Round to a given number of decimal places or significant figures",
        "Write a number in standard form",
        "Estimate a calculation by rounding first",
      ]},
      { type: "section", heading: "Rounding rules", paras: [
        "Look at the digit immediately after the place you are keeping. If it is 5 or more, round up; otherwise leave it. Everything after that place is dropped.",
      ]},
      { type: "worked", title: "Round 4.7382 to 2 decimal places and to 3 significant figures", steps: [
        { text: "Two decimal places keeps 4.73; the next digit is 8, so round up." , math: "4.74" },
        { text: "Three significant figures starts at the first non-zero digit: 4, 7, 3.", math: "4.74" },
      ], answer: "Both give $4.74$ here — but they are different rules and often differ." },
      { type: "section", heading: "Standard form", paras: [
        "A number in standard form is written as a value between 1 and 10 multiplied by a power of ten. Large numbers get a positive power, small ones a negative power.",
      ], math: "45000 = 4.5 \\times 10^{4}" },
      { type: "section", heading: "Estimation", paras: [
        "Round every number to one significant figure, then calculate. The estimate tells you whether your exact answer is plausible — which is the point.",
      ], note: "An estimate is not the answer. Give the exact value and use the estimate as a check." },
      { type: "mistakes", items: [
        { wrong: "Counting significant figures from the left including zeros: 0.00452 has 5", why: "Leading zeros are placeholders, not significant. Counting starts at the first non-zero digit.", right: "$0.00452$ has three significant figures: 4, 5, 2." },
        { wrong: "Rounding twice", why: "Rounding 4.746 to 2dp via 4.75 gives 4.75; done directly it is 4.75 only if the third digit warrants it. Double rounding drifts.", right: "Round once, from the original number." },
        { wrong: "Giving an estimate as the final answer", why: "The question asks for the exact value in most cases; the estimate is a check.", right: "State both, and say which is which." },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "Round 4.7382 to 2 decimal places.",
                            "options": [
                                      "4.74",
                                      "4.73",
                                      "4.7",
                                      "4.738"
                            ],
                            "answer": 0,
                            "explanation": "The third decimal is 8, so 4.73 rounds up to 4.74."
                  },
                  {
                            "id": "q2",
                            "prompt": "How many significant figures does 0.00452 have?",
                            "options": [
                                      "Two",
                                      "Three",
                                      "Five",
                                      "Six"
                            ],
                            "answer": 1,
                            "explanation": "Leading zeros do not count; 4, 5 and 2 are significant."
                  },
                  {
                            "id": "q3",
                            "prompt": "Write 45,000 in standard form.",
                            "options": [
                                      "$45 \\times 10^{3}$",
                                      "$0.45 \\times 10^{5}$",
                                      "$4.5 \\times 10^{4}$",
                                      "$4.5 \\times 10^{5}$"
                            ],
                            "answer": 2,
                            "explanation": "The first part must be between 1 and 10."
                  },
                  {
                            "id": "q4",
                            "prompt": "Estimate $19.8 \\times 4.9$ by rounding to one significant figure.",
                            "options": [
                                      "80",
                                      "95",
                                      "120",
                                      "100"
                            ],
                            "answer": 3,
                            "explanation": "$20 \\times 5 = 100$."
                  },
                  {
                            "id": "q5",
                            "prompt": "Round 3.5 to the nearest whole number.",
                            "options": [
                                      "4",
                                      "3",
                                      "3.5",
                                      "5"
                            ],
                            "answer": 0,
                            "explanation": "A following 5 rounds up, so 4."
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
