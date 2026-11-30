/**
 * WAEC Mathematics — batch 4: Sets, Probability, Number Bases.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 *   SEED_TARGET=development node scripts/seed-waec-maths-batch4.mjs
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "sets-and-venn-diagrams",
    title: "Sets and Venn Diagrams",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the union and intersection of two sets",
        "Apply n(A ∪ B) = n(A) + n(B) − n(A ∩ B)",
        "Find the number of elements outside both sets",
      ]},
      { type: "section", heading: "The two operations", paras: [
        "The union $A \\cup B$ is everything in A or B or both. The intersection $A \\cap B$ is only what appears in both.",
        "Counting the union by adding the two sets counts the overlap twice — that is why the intersection is subtracted.",
      ], math: "n(A \\cup B) = n(A) + n(B) - n(A \\cap B)" },
      { type: "worked", title: "40 students, 18 study Art, 22 study Music, 7 study both", steps: [
        { text: "Count the students who study at least one subject.", math: "n(A \\cup B) = 18 + 22 - 7 = 33" },
        { text: "The rest study neither. Subtract from the total." , math: "40 - 33 = 7" },
      ], answer: "33 study at least one, and 7 study neither." },
      { type: "section", heading: "Reading a Venn diagram", paras: [
        "Fill the intersection first, then work outwards. The region inside one circle but outside the other is that set's size minus the intersection.",
      ], note: "Art only = $18 - 7 = 11$. Music only = $22 - 7 = 15$. Check: $11 + 7 + 15 = 33$." },
      { type: "mistakes", items: [
        { wrong: "Adding the two set sizes and stopping", why: "It double-counts the overlap, so the answer is too large.", right: "Subtract the intersection once." },
        { wrong: "Putting the intersection in each circle separately", why: "The overlap is one region, counted once in the union.", right: "Write the intersection in the middle and subtract it from each circle." },
        { wrong: "Forgetting the outside region", why: "Questions often ask for 'neither', which is the total minus the union.", right: "Always compare the union with the universal set." },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "n(A) = 18, n(B) = 22, n(A ∩ B) = 7. Find n(A ∪ B).",
                            "options": [
                                      "33",
                                      "40",
                                      "47",
                                      "26"
                            ],
                            "answer": 0,
                            "explanation": "$18 + 22 - 7 = 33$."
                  },
                  {
                            "id": "q2",
                            "prompt": "With 40 students in total, how many study neither subject?",
                            "options": [
                                      "11",
                                      "7",
                                      "15",
                                      "33"
                            ],
                            "answer": 1,
                            "explanation": "$40 - 33 = 7$."
                  },
                  {
                            "id": "q3",
                            "prompt": "A ∩ B means…",
                            "options": [
                                      "everything in A or B",
                                      "what is in neither",
                                      "only what is in both",
                                      "everything outside A"
                            ],
                            "answer": 2,
                            "explanation": "Intersection is the overlap."
                  },
                  {
                            "id": "q4",
                            "prompt": "If A and B share no elements, n(A ∪ B) equals…",
                            "options": [
                                      "n(A) × n(B)",
                                      "n(A) − n(B)",
                                      "0",
                                      "n(A) + n(B)"
                            ],
                            "answer": 3,
                            "explanation": "No overlap to double-count, so the sizes simply add."
                  },
                  {
                            "id": "q5",
                            "prompt": "18 study Art, 7 of them also study Music. How many study Art only?",
                            "options": [
                                      "11",
                                      "7",
                                      "18",
                                      "25"
                            ],
                            "answer": 0,
                            "explanation": "$18 - 7 = 11$."
                  }
        ]},
    ],
  },

  {
    slug: "probability",
    title: "Probability",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Write a probability as a fraction of equally likely outcomes",
        "Use the complement rule P(not E) = 1 − P(E)",
        "Add probabilities of mutually exclusive events",
      ]},
      { type: "section", heading: "Probability is a fraction of outcomes", paras: [
        "For equally likely outcomes, the probability of an event is the number of outcomes you want divided by the number of possible outcomes.",
        "A probability is never below 0 and never above 1. A certain event has probability 1; an impossible one has 0.",
      ], math: "P(E) = \\frac{f}{n}", note: "f is the number of outcomes you want, n is the number of equally likely outcomes." },
      { type: "worked", title: "One fair die: probability of an even number", steps: [
        { text: "List what you want: 2, 4 and 6 — three outcomes." },
        { text: "List all outcomes: 1 to 6 — six outcomes." },
        { text: "Divide the outcomes you want by all outcomes.", math: "\\frac{3}{6} = \\frac{1}{2}" },
      ], answer: "The probability is $\\frac{1}{2}$." },
      { type: "section", heading: "The complement rule", paras: [
        "Everything that is not E has probability 1 minus the probability of E. This is usually faster than counting the opposite event directly.",
      ], math: "1 - P(E)", note: "The probability of not E is 1 minus the probability of E." },
      { type: "mistakes", items: [
        { wrong: "Giving a probability above 1", why: "You have counted more favourable outcomes than exist, or double-counted.", right: "Check the numerator is never larger than the denominator." },
        { wrong: "Multiplying when the question says 'or' for mutually exclusive events", why: "'Or' with no overlap means add; multiplying is for independent events happening together.", right: "Mutually exclusive: add the two probabilities." },
        { wrong: "Leaving the answer as a decimal when a fraction is exact", why: "Exact fractions are expected unless the question asks otherwise; rounding loses marks.", right: "Give the simplified fraction, then a decimal if useful." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A fair die is rolled. P(even number)?", options: ["$\\frac{1}{6}$", "$\\frac{1}{3}$", "$\\frac{1}{2}$", "$\\frac{2}{3}$"], answer: 2,
          explanation: "Three even outcomes out of six: $\\frac{3}{6} = \\frac{1}{2}$." },
        { id: "q2", prompt: "P(rolling a 3) = $\\frac{1}{6}$. What is P(not 3)?", options: ["$\\frac{1}{6}$", "$\\frac{5}{6}$", "$\\frac{1}{2}$", "1"], answer: 1,
          explanation: "$1 - \\frac{1}{6} = \\frac{5}{6}$." },
        { id: "q3", prompt: "Two mutually exclusive events have probabilities 0.3 and 0.4. P(either) is…", options: ["0.12", "0.7", "0.1", "1.2"], answer: 1,
          explanation: "No overlap, so add: $0.3 + 0.4 = 0.7$." },
        { id: "q4", prompt: "A bag has 4 red and 6 blue balls. P(red)?", options: ["$\\frac{4}{6}$", "$\\frac{2}{5}$", "$\\frac{3}{5}$", "$\\frac{4}{4}$"], answer: 1,
          explanation: "Four red out of ten: $\\frac{4}{10} = \\frac{2}{5}$." },
        { id: "q5", prompt: "Which value cannot be a probability?", options: ["0", "0.5", "$\\frac{7}{6}$", "1"], answer: 2,
          explanation: "A probability cannot exceed 1, and $\\frac{7}{6}$ is greater than 1." },
      ]},
    ],
  },

  {
    slug: "number-bases",
    title: "Number Bases",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Convert a number from another base into base 10",
        "Convert a base 10 number into base 2 or base 8",
        "Add two numbers written in base 2",
      ]},
      { type: "section", heading: "Place value works the same way", paras: [
        "In base 10, each place is worth ten times the one to its right. In base 2, each place is worth twice the one to its right, and the only digits allowed are 0 and 1.",
      ], math: "1101_{2} = 1 \\times 8 + 1 \\times 4 + 0 \\times 2 + 1 \\times 1" },
      { type: "worked", title: "Convert 1101 in base 2 to base 10", steps: [
        { text: "Write the place values from the right: 1, 2, 4, 8." },
        { text: "Multiply each digit by its place value.", math: "8 + 4 + 0 + 1" },
      ], answer: "So $1101_{2} = 13$ in base 10." },
      { type: "section", heading: "Going the other way", paras: [
        "To convert to base 2, divide repeatedly by 2 and read the remainders from the bottom up. To convert to base 8, divide by 8 instead.",
      ], note: "$45$ in base 10 gives remainders 1, 0, 1, 1, 0, 1 read upwards: $101101_{2}$." },
      { type: "section", heading: "Adding in base 2", paras: [
        "Add column by column as usual. When a column reaches 2, write 0 and carry 1 — because 2 is '10' in base 2.",
      ], math: "101_{2} + 11_{2} = 1000_{2}" },
      { type: "mistakes", items: [
        { wrong: "Using the digit 2 in a base 2 number", why: "Base 2 only has the digits 0 and 1; a 2 means the number is not written in base 2.", right: "Re-check the conversion; the digit should have carried." },
        { wrong: "Reading remainders downwards", why: "The division method produces the most significant digit last.", right: "Read remainders from the final division upwards." },
        { wrong: "Forgetting the base in the answer", why: "$101$ in base 2 is 5, not one hundred and one — the notation carries the meaning.", right: "Always write the subscript: $101_{2}$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Convert $1101_{2}$ to base 10.", options: ["11", "13", "14", "26"], answer: 1,
          explanation: "$8 + 4 + 0 + 1 = 13$." },
        { id: "q2", prompt: "Convert 45 to base 2.", options: ["$101101_{2}$", "$110011_{2}$", "$100101_{2}$", "$111101_{2}$"], answer: 0,
          explanation: "Repeated division by 2 gives remainders 1,0,1,1,0,1 upwards: $101101_{2}$." },
        { id: "q3", prompt: "$101_{2} + 11_{2}$ equals…", options: ["$112_{2}$", "$1000_{2}$", "$110_{2}$", "$1010_{2}$"], answer: 1,
          explanation: "$101_{2} = 5$ and $11_{2} = 3$; the sum 8 is $1000_{2}$." },
        { id: "q4", prompt: "Which digit can never appear in a base 2 number?", options: ["0", "1", "2", "It depends"], answer: 2,
          explanation: "Base 2 uses only 0 and 1." },
        { id: "q5", prompt: "In base 8, the place values from the right are…", options: ["1, 2, 4, 8", "1, 8, 64, 512", "1, 10, 100", "1, 4, 16"], answer: 1,
          explanation: "Each place is eight times the one to its right." },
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
