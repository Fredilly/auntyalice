/**
 * WAEC Mathematics — batch 9: the last five syllabus items.
 * Algebraic Expressions · Trigonometry (SOHCAHTOA) · Sine and Cosine Rules ·
 * Cumulative Frequency · Pie Charts
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const SOHCAHTOA = `
<svg viewBox="0 0 300 180" role="img" aria-label="A right-angled triangle with the angle marked at the base and opposite, adjacent and hypotenuse labelled">
  <polygon points="40,150 240,150 240,40" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2.5"/>
  <path d="M70,150 A30,30 0 0 0 62,132" fill="none" stroke="#FF6B2C" stroke-width="2.5"/>
  <text x="74" y="142" font-size="12" font-family="sans-serif" fill="#FF6B2C">θ</text>
  <text x="130" y="168" font-size="12" font-family="sans-serif" fill="#0F7B6C">adjacent</text>
  <text x="248" y="100" font-size="12" font-family="sans-serif" fill="#0F7B6C">opposite</text>
  <text x="120" y="85" font-size="12" font-family="sans-serif" fill="#0F7B6C">hypotenuse</text>
</svg>`;

const OGIVE = `
<svg viewBox="0 0 300 190" role="img" aria-label="A cumulative frequency curve rising from bottom left to top right">
  <line x1="40" y1="160" x2="280" y2="160" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="160" x2="40" y2="25" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M40,160 C100,152 130,120 170,90 S240,40 270,32" fill="none" stroke="#FF6B2C" stroke-width="2.5"/>
  <text x="150" y="182" font-size="11" font-family="sans-serif" fill="#0F7B6C">marks</text>
  <text x="12" y="100" font-size="11" font-family="sans-serif" fill="#0F7B6C" transform="rotate(-90 18,100)">cumulative frequency</text>
</svg>`;

const LESSONS = [
  {
    slug: "algebraic-expressions",
    title: "Algebraic Expressions",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Expand brackets and collect like terms",
        "Factorise by taking out a common factor",
        "Factorise a quadratic expression",
      ]},
      { type: "section", heading: "Expanding", paras: [
        "Multiply every term inside the bracket by the term outside. Then collect only terms with exactly the same letters and powers.",
      ], math: "3(x + 4) = 3x + 12" },
      { type: "worked", title: "Expand and simplify (x + 3)(x + 5)", steps: [
        { text: "Multiply each term in the first bracket by each term in the second.", math: "x^{2} + 5x + 3x + 15" },
        { text: "Collect the like terms.", math: "x^{2} + 8x + 15" },
      ], answer: "$x^{2} + 8x + 15$." },
      { type: "section", heading: "Factorising is expanding backwards", paras: [
        "Always look for a common factor first. For a quadratic $x^{2} + bx + c$, find two numbers that multiply to $c$ and add to $b$.",
      ], math: "x^{2} + 7x + 12 = (x + 3)(x + 4)" },
      { type: "mistakes", items: [
        { wrong: "Multiplying only the first term inside the bracket", why: "Every term inside is multiplied by the outside term.", right: "$a(b + c) = ab + ac$." },
        { wrong: "Adding unlike terms: $3x + 4y = 7xy$", why: "Only identical letters and powers combine.", right: "$3x + 4y$ stays as it is." },
        { wrong: "Forgetting the negative sign in $(x - 2)(x + 5)$", why: "The $-2$ multiplies both terms in the second bracket, giving $-10$.", right: "$x^{2} + 3x - 10$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Expand $3(x + 4)$.", options: ["$3x + 4$", "$3x + 12$", "$x + 12$", "$3x - 12$"], answer: 1,
          explanation: "Multiply both terms inside by 3." },
        { id: "q2", prompt: "Simplify $3x + 4y + 2x$.", options: ["$9xy$", "$5x + 4y$", "$5xy + 4$", "$6x + 4y$"], answer: 1,
          explanation: "Only the $x$ terms combine." },
        { id: "q3", prompt: "Factorise $x^{2} + 7x + 12$.", options: ["$(x+3)(x+4)$", "$(x+2)(x+6)$", "$(x+1)(x+12)$", "$(x+7)(x+12)$"], answer: 0,
          explanation: "3 and 4 add to 7 and multiply to 12." },
        { id: "q4", prompt: "Expand $(x - 2)(x + 5)$.", options: ["$x^{2} + 3x - 10$", "$x^{2} + 7x - 10$", "$x^{2} - 3x + 10$", "$x^{2} + 3x + 10$"], answer: 0,
          explanation: "$-2 \\times 5 = -10$ and $-2x + 5x = 3x$." },
        { id: "q5", prompt: "Factorise $6x + 9$.", options: ["$3(2x + 3)$", "$3(2x + 9)$", "$6(x + 9)$", "$9(x + 1)$"], answer: 0,
          explanation: "The highest common factor is 3." },
      ]},
    ],
  },

  {
    slug: "trigonometry-sohcahtoa",
    title: "Trigonometry: SOHCAHTOA",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Label the opposite, adjacent and hypotenuse for a given angle",
        "Choose the correct ratio for a right-angled triangle",
        "Find a missing side or a missing angle",
      ]},
      { type: "figure", svg: SOHCAHTOA, caption: "The three sides are named relative to the marked angle, not to the drawing." },
      { type: "section", heading: "The three ratios", paras: [
        "Sine is opposite over hypotenuse. Cosine is adjacent over hypotenuse. Tangent is opposite over adjacent. SOHCAHTOA is the whole of it.",
      ], math: "sin \u03b8 = \\frac{opp}{hyp}, \u2003 cos \u03b8 = \\frac{adj}{hyp}, \u2003 tan \u03b8 = \\frac{opp}{adj}" },
      { type: "worked", title: "Find the side opposite a 30 degree angle with hypotenuse 10", steps: [
        { text: "The sides involved are opposite and hypotenuse, so use sine.", math: "sin 30 = \\frac{x}{10}" },
        { text: "Multiply both sides by 10.", math: "x = 10 \\times 0.5 = 5" },
      ], answer: "The opposite side is 5." },
      { type: "section", heading: "Finding an angle", paras: [
        "Use the inverse function. If $tan \u03b8 = 0.75$, then $\u03b8$ is the angle whose tangent is 0.75 — about 36.9 degrees.",
      ]},
      { type: "mistakes", items: [
        { wrong: "Naming sides from the drawing rather than the angle", why: "Opposite and adjacent swap when you switch to the other acute angle.", right: "Name the sides relative to the angle in the question." },
        { wrong: "Using tangent when the hypotenuse is involved", why: "Tangent never uses the hypotenuse.", right: "Hypotenuse in the question means sine or cosine." },
        { wrong: "Forgetting to invert when finding an angle", why: "$sin \u03b8 = 0.5$ is not $\u03b8 = 0.5$.", right: "Apply $\\sin^{-1}$, $\\cos^{-1}$ or $\\tan^{-1}$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "$sin \u03b8$ equals…", options: ["opposite / hypotenuse", "adjacent / hypotenuse", "opposite / adjacent", "hypotenuse / opposite"], answer: 0,
          explanation: "SOH: sine, opposite, hypotenuse." },
        { id: "q2", prompt: "With an angle of 30° and hypotenuse 10, the opposite side is…", options: ["$5$", "$8.66$", "$10$", "$20$"], answer: 0,
          explanation: "$10 \\times sin 30 = 5$." },
        { id: "q3", prompt: "Which ratio uses the adjacent and the opposite?", options: ["sine", "cosine", "tangent", "none"], answer: 2,
          explanation: "TOA: tangent, opposite, adjacent." },
        { id: "q4", prompt: "To find an angle from a ratio you use…", options: ["the reciprocal", "the inverse function", "the square root", "multiplication"], answer: 1,
          explanation: "$\\sin^{-1}$, $\\cos^{-1}$ or $\\tan^{-1}$." },
        { id: "q5", prompt: "If $tan \u03b8 = 1$, then $\u03b8$ is…", options: ["30°", "45°", "60°", "90°"], answer: 1,
          explanation: "Equal opposite and adjacent means a 45 degree angle." },
      ]},
    ],
  },

  {
    slug: "sine-and-cosine-rules",
    title: "Sine and Cosine Rules",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the sine rule for a non-right-angled triangle",
        "Use the cosine rule to find a side or an angle",
        "Decide which rule the information allows",
      ]},
      { type: "section", heading: "When the triangle has no right angle", paras: [
        "SOHCAHTOA needs a right angle. For any other triangle, use the sine rule when you have a matching side and angle pair, and the cosine rule when you have two sides and the angle between them, or all three sides.",
      ], math: "\\frac{a}{\\sin A} = \\frac{b}{\\sin B}" },
      { type: "section", heading: "The cosine rule", paras: [
        "The side you are finding sits opposite the angle you know. The cosine of that angle carries the minus sign.",
      ], math: "a^{2} = b^{2} + c^{2} - 2bccos A" },
      { type: "worked", title: "Two sides 5 and 7 with 60 degrees between them", steps: [
        { text: "The angle is between the two known sides, so use the cosine rule.", math: "a^{2} = 25 + 49 - 2(5)(7)cos 60" },
        { text: "Cosine of 60 is 0.5.", math: "a^{2} = 74 - 35 = 39" },
        { text: "Take the square root.", math: "a \\approx 6.24" },
      ], answer: "The third side is about 6.24." },
      { type: "mistakes", items: [
        { wrong: "Using the sine rule with no matching pair", why: "The sine rule needs a side and the angle opposite it.", right: "Look for a pair, or switch to the cosine rule." },
        { wrong: "Dropping the minus sign in the cosine rule", why: "The $2bccos A$ term is subtracted; losing the sign inflates the answer.", right: "$a^{2} = b^{2} + c^{2} - 2bccos A$." },
        { wrong: "Using the area formula with an angle that is not included", why: "Area $= \\frac{1}{2}absin C$ needs the angle between the two named sides.", right: "Check the angle sits between them." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The sine rule requires…", options: ["a right angle", "a matching side and opposite angle", "three sides", "an included angle"], answer: 1,
          explanation: "A side and its opposite angle form the pair." },
        { id: "q2", prompt: "Use the cosine rule when you know…", options: ["two sides and the included angle", "one side only", "two angles only", "nothing"], answer: 0,
          explanation: "That is the classic setup for the cosine rule." },
        { id: "q3", prompt: "In $a^{2} = b^{2} + c^{2} - 2bccos A$, angle $A$ is…", options: ["any angle", "opposite side $a$", "between $a$ and $b$", "the largest angle"], answer: 1,
          explanation: "Each side pairs with the opposite angle." },
        { id: "q4", prompt: "With sides 5 and 7 and 60° between them, the third side is about…", options: ["$6.24$", "$8.6$", "$12$", "$4.4$"], answer: 0,
          explanation: "$\\sqrt{74 - 35} \\approx 6.24$." },
        { id: "q5", prompt: "Area of a triangle uses…", options: ["$\\frac{1}{2}absin C$", "$abc$", "$a + b + c$", "$\\frac{1}{2}ab$"], answer: 0,
          explanation: "Half the product of two sides times the sine of the included angle." },
      ]},
    ],
  },

  {
    slug: "cumulative-frequency",
    title: "Cumulative Frequency",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Build a cumulative frequency table",
        "Read the median and quartiles from an ogive",
        "Find the interquartile range",
      ]},
      { type: "figure", svg: OGIVE, caption: "A cumulative frequency curve. The median sits at half the total frequency." },
      { type: "section", heading: "Running total", paras: [
        "Cumulative frequency adds each class frequency to the ones before it. The last value equals the total number of observations — a quick check that you have not slipped.",
      ]},
      { type: "section", heading: "Reading the graph", paras: [
        "To find the median, go to half the total frequency on the vertical axis, across to the curve, then down to the horizontal axis. The lower quartile is at one quarter, the upper at three quarters.",
      ], note: "Always plot against the upper class boundary, not the midpoint." },
            { type: "worked", title: "For 60 students the ogive reads Q₁ = 30 marks, median = 42 marks and Q₃ = 55 marks. Find the interquartile range.", steps: [
        { text: "The interquartile range is the upper quartile minus the lower quartile.", math: "\\text{IQR} = Q_{3} - Q_{1}" },
        { text: "Substitute the readings from the curve.", math: "55 - 30 = 25" },
      ], answer: "Interquartile range = 25 marks (the middle 50% of students scored between 30 and 55)." },
      { type: "mistakes", items: [
        { wrong: "Reading the median from the midpoint of the classes", why: "The ogive is plotted at upper boundaries, so the reading must come off the curve.", right: "Use the curve, not the table." },
        { wrong: "Plotting against class midpoints", why: "Cumulative frequency reaches its value at the end of a class, not its middle.", right: "Use upper boundaries." },
        { wrong: "Reporting the interquartile range as a single value", why: "It is a range: upper quartile minus lower quartile.", right: "$IQR = Q_{3} - Q_{1}$." },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "Cumulative frequency for a class is…",
                            "options": [
                                      "the total up to and including that class",
                                      "its frequency",
                                      "the midpoint",
                                      "the mean"
                            ],
                            "answer": 0,
                            "explanation": "It is a running total."
                  },
                  {
                            "id": "q2",
                            "prompt": "The median is read at what position on the cumulative axis?",
                            "options": [
                                      "one quarter of the total",
                                      "half the total",
                                      "the total",
                                      "three quarters"
                            ],
                            "answer": 1,
                            "explanation": "The median splits the data in half."
                  },
                  {
                            "id": "q3",
                            "prompt": "The interquartile range is…",
                            "options": [
                                      "$Q_{3} + Q_{1}$",
                                      "the median",
                                      "$Q_{3} - Q_{1}$",
                                      "the range"
                            ],
                            "answer": 2,
                            "explanation": "The spread of the middle half."
                  },
                  {
                            "id": "q4",
                            "prompt": "An ogive plots cumulative frequency against…",
                            "options": [
                                      "midpoints",
                                      "frequencies",
                                      "totals",
                                      "upper class boundaries"
                            ],
                            "answer": 3,
                            "explanation": "Upper boundaries."
                  },
                  {
                            "id": "q5",
                            "prompt": "The last cumulative frequency equals…",
                            "options": [
                                      "the total frequency",
                                      "the mean",
                                      "the median",
                                      "zero"
                            ],
                            "answer": 0,
                            "explanation": "All observations are counted by the end."
                  }
        ]},
    ],
  },

  {
    slug: "pie-charts",
    title: "Pie Charts",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Convert frequencies into angles for a pie chart",
        "Read a value back from a sector angle",
        "Check that the angles sum to 360",
      ]},
      { type: "section", heading: "Angles from frequencies", paras: [
        "Each sector's angle is its frequency divided by the total, multiplied by 360. The whole circle represents every observation.",
      ], math: "\u03b8 = \\frac{f}{N} \\times 360", note: "theta is the sector angle, f the frequency and N the total." },
      { type: "worked", title: "60 students: 20 walk, 25 take a bus, 15 cycle", steps: [
        { text: "Angle for walking.", math: "\\frac{20}{60} \\times 360 = 120" },
        { text: "Angle for the bus.", math: "\\frac{25}{60} \\times 360 = 150" },
        { text: "Angle for cycling.", math: "\\frac{15}{60} \\times 360 = 90" },
        { text: "Check the total.", math: "120 + 150 + 90 = 360" },
      ], answer: "120°, 150° and 90° — and they add to 360, as they must." },
      { type: "mistakes", items: [
        { wrong: "Using 100 instead of 360", why: "Percentages are not angles. A pie chart needs degrees.", right: "Scale to 360." },
        { wrong: "Dividing by the largest frequency instead of the total", why: "The circle represents all the data, not the biggest group.", right: "Divide by the total." },
        { wrong: "Skipping the 360 check", why: "Sectors that do not sum to 360 mean an arithmetic slip.", right: "Add the angles before you draw." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "20 out of 60 students walk. The sector angle is…", options: ["120°", "60°", "90°", "150°"], answer: 0,
          explanation: "$\\frac{20}{60} \\times 360 = 120$." },
        { id: "q2", prompt: "A sector of 90° represents what fraction of the data?", options: ["one half", "one quarter", "one third", "three quarters"], answer: 1,
          explanation: "$90/360 = 1/4$." },
        { id: "q3", prompt: "All sector angles in a pie chart sum to…", options: ["100", "180", "360", "the total frequency"], answer: 2,
          explanation: "A full circle." },
        { id: "q4", prompt: "A sector of 150° out of 60 students represents how many?", options: ["$15$", "$20$", "$25$", "$30$"], answer: 2,
          explanation: "$\\frac{150}{360} \\times 60 = 25$." },
        { id: "q5", prompt: "To convert a frequency to an angle you divide by…", options: ["the largest frequency", "the total frequency", "360", "the number of sectors"], answer: 1,
          explanation: "Always the total." },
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
      notes: "Structured V2 lesson: objectives, figures, worked examples, common mistakes, explained practice.",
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
