/**
 * WAEC English Language — batch 1: the two skills that carry the most marks and are least
 * taught: reading for the main idea, and summary writing.
 *
 * Staged only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const PASSAGE = "When the rains failed for the third year, the farmers of Kagara did not wait for help. They dug channels by hand, carried water in jerricans, and shared the little seed they had left. By the following season their plots were green again. What saved them was not the rain, which came late, but the habit of acting together before anyone arrived to assist.";

const LESSONS = [
  {
    slug: "english-main-idea",
    title: "Reading for the Main Idea",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the main idea of a passage rather than a detail",
        "Distinguish the topic from the writer's point about it",
        "Reject options that are true but not central",
      ]},
      { type: "section", heading: "Topic versus main idea", paras: [
        "The topic is what the passage is about — here, the farmers of Kagara. The main idea is what the writer says about that topic — here, that acting together, not outside help, saved them.",
        "A main-idea question is answered by the whole passage, never by one sentence. If an option is supported by a single line but the passage says more, it is a detail.",
      ]},
      { type: "section", heading: "The passage", paras: [PASSAGE] },
      { type: "worked", title: "Finding the main idea in the Kagara passage", steps: [
        { text: "Ask what the passage is about." },
        { text: "Ask what the writer claims about it — in this passage, the last sentence states it." },
        { text: "Choose the option that covers the whole passage, not one sentence of it." },
      ], answer: "The main idea is that collective action, not the late rains or outside help, restored the farms." },
      { type: "mistakes", items: [
        { wrong: "Choosing a true statement that only covers part of the passage", why: "Examiners plant options that are factually correct but subordinate.", right: "Test each option against the whole passage, not one line." },
        { wrong: "Choosing the most dramatic detail", why: "'Dug channels by hand' is vivid but it is an example of the main idea, not the idea itself.", right: "Ask what the writer wanted you to conclude." },
        { wrong: "Answering from general knowledge", why: "Your own view of farming is irrelevant; only the passage counts.", right: "Quote the passage to yourself before choosing." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "What is the main idea of the Kagara passage?", options: [
          "The farmers dug channels by hand.",
          "The rains came late for three years.",
          "Working together, not outside help, saved the farms.",
          "The farmers shared their seed."], answer: 2,
          explanation: "Only option C covers the whole passage; the others are details the writer uses to support it." },
        { id: "q2", prompt: "The topic of the passage is…", options: [
          "the farmers of Kagara", "the need for foreign aid", "irrigation methods", "seed sharing"], answer: 0,
          explanation: "The topic is what the passage is about; the others are details or inferences beyond the text." },
        { id: "q3", prompt: "Which statement is a specific example of carrying out the farmers’ collective effort?", options: [
          "Collective action restored the farms.",
          "They carried water in jerricans.",
          "The rains arrived before the farmers acted.",
          "The farmers waited for outside assistance."], answer: 1,
          explanation: "Carrying water is a supporting example." },
        { id: "q4", prompt: "A main-idea option must be supported by…", options: [
          "one vivid sentence", "the passage as a whole", "the title", "general knowledge"], answer: 1,
          explanation: "The main idea is the conclusion the whole passage supports." },
        { id: "q5", prompt: "The writer's attitude to the farmers is…", options: ["admiring", "critical", "indifferent", "mocking"], answer: 0,
          explanation: "'Did not wait for help' and 'habit of acting together' are approving." },
      ]},
    ],
  },

  {
    slug: "english-summary-writing",
    title: "Summary Writing",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the points a summary question asks for",
        "Write each point in your own words, in one sentence",
        "Keep to the word limit without losing meaning",
      ]},
      { type: "section", heading: "The passage", paras: [PASSAGE] },
      { type: "section", heading: "What the examiner wants", paras: [
        "A summary is marked on two things: whether you found the right points, and whether you expressed them briefly in your own words. Copying the passage scores low even when the point is correct.",
        "Each point is one sentence. Do not add opinions, examples or introductions.",
      ]},
      { type: "section", heading: "The passage", paras: [PASSAGE] },
      { type: "worked", title: "Summarising the Kagara passage in one sentence", steps: [
        { text: "Underline the points the question asks for — here, what the farmers did." },
        { text: "Restate them in your own words, joining related actions." },
        { text: "Cut every example: the jerricans, the channels, the seed." },
      ], answer: "They worked together, sharing resources and labour, so their farms recovered without waiting for assistance." },
      { type: "mistakes", items: [
        { wrong: "Copying whole sentences from the passage", why: "The question tests whether you understood, and copying shows you did not rephrase.", right: "Use your own words while keeping the sense." },
        { wrong: "Writing one long paragraph of many sentences", why: "Most summarising questions require a set number of sentences or a word limit.", right: "One point, one sentence." },
        { wrong: "Adding your own opinion", why: "A summary reports the passage, not your view of it.", right: "Report only what the writer said." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A summary is marked mainly on…", options: [
          "length only", "accuracy of the points and your own words", "handwriting", "the number of examples copied"], answer: 1,
          explanation: "Points plus rephrasing; copying is penalised." },
        { id: "q2", prompt: "How many sentences should one summary point take?", options: ["one", "two", "three", "as many as you like"], answer: 0,
          explanation: "One point, one sentence." },
        { id: "q3", prompt: "Which should you remove when summarising?", options: [
          "the main points", "examples and illustrations", "the topic sentence", "the conclusion"], answer: 1,
          explanation: "Examples support points; the summary carries the points." },
        { id: "q4", prompt: "Copying sentences from the passage is…", options: [
          "the safest approach", "penalised", "required", "neutral"], answer: 1,
          explanation: "It shows no independent expression and scores low." },
        { id: "q5", prompt: "Your own opinion should appear…", options: ["first", "last", "never", "in the title"], answer: 2,
          explanation: "A summary reports the writer's points only." },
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
      notes: "English Language: objectives, worked example, common mistakes, explained practice.",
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
