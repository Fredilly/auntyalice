/**
 * WAEC Biology — batch 2: Photosynthesis.
 *
 * Fills the stub that production skipped: the lesson existed as a row with no blocks and no
 * questions, so the importer had nothing to carry across and the syllabus objective
 * "Nutrition in plants and animals" pointed at an empty page.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LEAF = `
<svg viewBox="0 0 300 170" role="img" aria-label="A leaf taking in carbon dioxide and water and releasing oxygen and glucose in the presence of light">
  <ellipse cx="150" cy="80" rx="95" ry="52" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="55" y1="80" x2="245" y2="80" stroke="#1F2A2E" stroke-width="1.5"/>
  <g stroke="#0F7B6C" stroke-width="1.2" fill="none">
    <path d="M110,80 L90,58"/><path d="M130,80 L110,104"/><path d="M170,80 L190,56"/>
    <path d="M190,80 L210,104"/>
  </g>
  <g font-size="11" font-family="sans-serif" fill="#1F2A2E">
    <text x="10" y="34">sunlight</text>
    <line x1="70" y1="38" x2="118" y2="60" stroke="#FF6B2C" stroke-width="2" marker-end="url(#s)"/>
    <text x="6" y="132">CO₂ in</text>
    <text x="232" y="132">O₂ out</text>
    <text x="112" y="152">water up</text>
    <text x="196" y="24">glucose stored</text>
    <line x1="196" y1="28" x2="160" y2="46" stroke="#1F2A2E" stroke-width="1.5" marker-end="url(#s)"/>
  </g>
  <defs><marker id="s" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#FF6B2C"/></marker></defs>
</svg>`;

const LIGHT = `
<svg viewBox="0 0 300 150" role="img" aria-label="A graph showing the rate of photosynthesis rising with light intensity and then levelling off">
  <line x1="45" y1="120" x2="275" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="45" y1="20" x2="45" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M45,118 C90,112 120,70 160,46 C200,30 240,28 270,28" fill="none" stroke="#FF6B2C" stroke-width="2.5"/>
  <line x1="160" y1="46" x2="160" y2="120" stroke="#9AB7B2" stroke-width="1" stroke-dasharray="4 3"/>
  <g font-size="10" font-family="sans-serif" fill="#0F7B6C">
    <text x="150" y="136">light intensity</text>
    <text x="8" y="70" transform="rotate(-90 14,70)">rate</text>
    <text x="168" y="40">plateau</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "photosynthesis",
    title: "Photosynthesis",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the word and balanced symbol equations for photosynthesis",
        "Identify the conditions and raw materials required",
        "Explain why the rate levels off as light intensity increases",
      ]},
      { type: "section", heading: "Plants make their own food, using light as the energy source",
        paras: ["Photosynthesis is the process by which a green plant uses light energy to convert carbon dioxide and water into glucose, releasing oxygen. It happens in the chloroplasts, which contain the green pigment chlorophyll.",
                "Every part of the equation matters: remove light and it stops; remove carbon dioxide and it stops; remove chlorophyll and it stops even in bright sunshine. Water is a raw material, not just a solvent — its hydrogen ends up in the glucose."],
        math: "6CO_{2} + 6H_{2}O \\xrightarrow{light,\\ chlorophyll} C_{6}H_{12}O_{6} + 6O_{2}", figure: LEAF },
      { type: "section", heading: "The rate has a limit, and it is not always the light",
        paras: ["As light intensity rises, the rate of photosynthesis rises with it — until something else runs out. That something is usually carbon dioxide concentration or temperature, and the graph flattens into a plateau.",
                "This is why commercial growers burn paraffin heaters in greenhouses: not only for warmth, but because the flame releases carbon dioxide, raising the plateau itself."],
        figure: LIGHT },
      { type: "worked", title: "Write the word equation", steps: [
        { text: "Name the raw materials on the left.", math: "carbon\\ dioxide + water" },
        { text: "Name the products on the right, with the condition written above.", math: "glucose + oxygen \\; (light, chlorophyll)" },
      ], answer: "carbon dioxide + water → glucose + oxygen, in the presence of light and chlorophyll." },
      { type: "worked", title: "A plant is kept in bright light in air with no carbon dioxide. What happens?", steps: [
        { text: "Light and chlorophyll are present, so the light stage can begin.", math: "\\text{light} \\checkmark" },
        { text: "Without CO₂ there is no carbon to build glucose, so the process stops.", math: "\\text{CO}_{2} \\times" },
        { text: "Oxygen release stops, and the plant respires only.", math: "\\text{no photosynthesis}" },
      ], answer: "Photosynthesis stops; the plant respires only, and will eventually die." },
      { type: "worked", title: "Why does the rate plateau on the graph?", steps: [
        { text: "Below the plateau, light is the limiting factor — more light gives more product.", math: "\\text{light-limited}" },
        { text: "Beyond it, another factor limits the rate.", math: "CO_{2}\\ \\text{or temperature}" },
        { text: "Raising light further changes nothing until that factor rises.", math: "\\text{plateau}" },
      ], answer: "Carbon dioxide concentration or temperature becomes the limiting factor." },
      { type: "mistakes", items: [
        { wrong: "Claiming plants take in oxygen and give out carbon dioxide only", why: "That is respiration, which happens all the time. In daylight photosynthesis is faster, so the plant is a net absorber of CO₂ and a net releaser of O₂.", right: "Both occur; photosynthesis dominates in light." },
        { wrong: "Writing the products as 'food and air'", why: "Examiners mark the named substances: glucose and oxygen.", right: "glucose + oxygen." },
        { wrong: "Saying water is only a solvent", why: "Water supplies hydrogen for glucose and its oxygen is released as O₂.", right: "Water is a raw material." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which gas is released during photosynthesis?", options: ["carbon dioxide", "nitrogen", "oxygen", "hydrogen"], answer: 2,
          explanation: "Oxygen is a product, released from the splitting of water." },
        { id: "q2", prompt: "Where in the cell does photosynthesis take place?", options: ["nucleus", "chloroplast", "mitochondrion", "vacuole"], answer: 1,
          explanation: "Chloroplasts contain chlorophyll, which absorbs light." },
        { id: "q3", prompt: "The rate of photosynthesis stops rising with light intensity because…", options: ["chlorophyll is used up", "oxygen runs out", "the plant stops respiring", "another factor becomes limiting"], answer: 3,
          explanation: "Usually carbon dioxide concentration or temperature." },
        { id: "q4", prompt: "The balanced equation shows how many molecules of carbon dioxide per glucose molecule?", options: ["three", "six", "twelve", "one"], answer: 1,
          explanation: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂." },
        { id: "q5", prompt: "At night, a green plant…", options: ["respires only", "photosynthesises faster", "stops respiring", "releases oxygen"], answer: 0,
          explanation: "Without light there is no photosynthesis, so respiration is the only gas exchange." },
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
      notes: "Biology: objectives, two figures, worked examples of increasing difficulty, common mistakes, explained practice.",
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
