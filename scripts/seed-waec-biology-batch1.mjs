/**
 * WAEC Biology — batch 1. Establishes the science lesson standard: a labelled diagram,
 * precise definitions, a worked explanation, common mistakes, and original exam-style
 * questions with explanations.
 *
 * New content carries explicit `subject`. Staged only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });
const SUBJECT = "biology";

const CELL = `
<svg viewBox="0 0 340 190" role="img" aria-label="A plant cell labelled with cell wall, cell membrane, nucleus, chloroplasts and vacuole">
  <rect x="20" y="20" width="300" height="150" rx="10" fill="#EAF6E8" stroke="#2F6B2A" stroke-width="4"/>
  <rect x="28" y="28" width="284" height="134" rx="8" fill="#F4FBF2" stroke="#4C8C3F" stroke-width="2"/>
  <circle cx="110" cy="95" r="26" fill="#FFE9C7" stroke="#8A6A2F" stroke-width="2"/>
  <circle cx="110" cy="95" r="8" fill="#8A6A2F"/>
  <ellipse cx="215" cy="80" rx="46" ry="30" fill="#CFE8F7" stroke="#31678A" stroke-width="2"/>
  <ellipse cx="265" cy="130" rx="16" ry="10" fill="#9BD07C" stroke="#2F6B2A" stroke-width="2"/>
  <ellipse cx="292" cy="112" rx="14" ry="9" fill="#9BD07C" stroke="#2F6B2A" stroke-width="2"/>
  <text x="86" y="148" font-size="11" font-family="sans-serif" fill="#2F6B2A">nucleus</text>
  <text x="186" y="126" font-size="11" font-family="sans-serif" fill="#31678A">vacuole</text>
  <text x="232" y="160" font-size="11" font-family="sans-serif" fill="#2F6B2A">chloroplast</text>
  <text x="150" y="42" font-size="11" font-family="sans-serif" fill="#4C8C3F">cell wall</text>
  <text x="60" y="180" font-size="11" font-family="sans-serif" fill="#2F6B2A">cell membrane</text>
  <line x1="86" y1="176" x2="92" y2="168" stroke="#2F6B2A" stroke-width="1"/>
</svg>`;

const LESSONS = [
  {
    slug: "biology-cell-structure",
    title: "Cell Structure: Plant and Animal Cells",
    subject: SUBJECT,
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Name the parts of a plant and an animal cell and state one function of each",
        "Distinguish plant from animal cells on evidence",
        "Explain why a structure is present in one cell type and absent in the other",
      ]},
      { type: "figure", svg: CELL, caption: "A plant cell. The cell wall, a large vacuole and chloroplasts are the three structures an animal cell never has." },
      { type: "demo", kind: "cell-parts", caption: "Tap each part to find out what it does before you are asked about it." },
      { type: "section", heading: "Definitions that earn marks", paras: [
        "A **cell** is the smallest unit of an organism that can carry out all the processes of life. A **eukaryotic** cell has its genetic material enclosed in a nucleus; a **prokaryotic** cell, such as a bacterium, does not.",
        "Definitions in examinations are marked word by word. 'The basic unit of life' scores less than naming what the unit can do.",
      ]},
      { type: "section", heading: "The shared structures", paras: [
        "Both cell types have a **cell membrane** controlling what enters and leaves, **cytoplasm** where reactions occur, a **nucleus** holding DNA, and **mitochondria** where aerobic respiration releases energy.",
        "Ribosomes build proteins in both; they are too small to see on a light micrograph.",
      ]},
      { type: "section", heading: "The three differences", paras: [
        "A plant cell has a **cellulose cell wall** for support, a **large permanent vacuole** of cell sap that keeps the cell turgid, and **chloroplasts** containing chlorophyll for photosynthesis. An animal cell has none of these; it may have small temporary vacuoles instead.",
      ]},
      { type: "worked", title: "A cell has a wall and chloroplasts but no visible nucleus. What can you say?", steps: [
        { text: "A cellulose wall and chloroplasts mean it is not an animal cell." },
        { text: "No visible nucleus is expected in a prokaryote, but prokaryotes have no chloroplasts or cellulose wall." },
        { text: "Re-examine the image: the nucleus may simply be unstained or out of the plane of section." },
      ], answer: "The safe answer is that it is a plant cell with the nucleus not visible in this preparation — not a prokaryote, because a prokaryote would lack chloroplasts and a cellulose wall." },
      { type: "mistakes", items: [
        { wrong: "Saying animal cells have no vacuoles", why: "They can have small temporary vacuoles; the difference is a large permanent one.", right: "Plant: large permanent vacuole. Animal: small, temporary, if any." },
        { wrong: "Confusing the cell wall with the cell membrane", why: "Every cell has a membrane; only plants have the cellulose wall outside it.", right: "Membrane = all cells. Wall = plants." },
        { wrong: "Writing definitions by feel", why: "Examiners award marks for specific functions, not for vague praise of cells.", right: "Name the part, then state what it does." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which structure is present in a plant cell but never in an animal cell?", options: [
          "Mitochondrion", "Chloroplast", "Cell membrane", "Ribosome"], answer: 1,
          explanation: "Chloroplasts carry out photosynthesis and occur only in plant cells." },
        { id: "q2", prompt: "The function of the large permanent vacuole is to…", options: [
          "release energy", "keep the cell turgid", "build proteins", "control entry of substances"], answer: 1,
          explanation: "Cell sap presses outwards, keeping the cell firm." },
        { id: "q3", prompt: "Aerobic respiration takes place mainly in the…", options: [
          "nucleus", "chloroplast", "mitochondrion", "cell wall"], answer: 2,
          explanation: "Mitochondria release energy from glucose using oxygen." },
        { id: "q4", prompt: "Which pair do plant and animal cells share?", options: [
          "Cell wall and chloroplast", "Nucleus and cell membrane", "Large vacuole and wall", "Chloroplast and vacuole"], answer: 1,
          explanation: "Both have a nucleus and a membrane; the others are plant-only." },
        { id: "q5", prompt: "A bacterium differs from a plant cell because it…", options: [
          "has no nucleus", "has no cytoplasm", "has no membrane", "has no DNA"], answer: 0,
          explanation: "Prokaryotes have no nucleus; their DNA lies free in the cytoplasm." },
      ]},
    ],
  },
];

if (process.env.SEED_TARGET !== "development") {
  console.error("REFUSING: set SEED_TARGET=development");
  process.exit(1);
}

const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8")
  .split("\n").find((x) => x.startsWith("DATABASE_URL="));
const url = process.env.DATABASE_URL || line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");

const probe = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await probe.connect();
const devStaff = (await probe.query("select count(*)::int n from academy.staff where auth_subject like 'dev:%'")).rows[0].n;
await probe.end();
if (!devStaff) { console.error("REFUSING: not the development database"); process.exit(1); }

const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();
const teacher = (await c.query("select id, auth_subject from academy.staff where role='teacher' and active limit 1")).rows[0];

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
      title: lesson.title, slug: lesson.slug, subject: lesson.subject, examTracks: lesson.examTracks, videoId: null,
      notes: "Biology: labelled diagram, precise definitions, worked reasoning, explained exam-style practice.",
      questions: practice.questions, blocks: lesson.blocks,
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
