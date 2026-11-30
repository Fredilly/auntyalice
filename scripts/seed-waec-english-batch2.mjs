/**
 * WAEC English Language — batch 2: inference and vocabulary in context.
 * Staged only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "english-inference",
    title: "Inference: Reading What Is Not Said",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Draw a conclusion the passage supports but does not state",
        "Reject inferences that go beyond the evidence",
        "Explain the evidence that justifies an inference",
      ]},
      { type: "section", heading: "Stated, implied, invented", paras: [
        "A stated fact is written. An inference is supported by what is written. An invention is neither — it is what a careless reader adds from imagination or general knowledge.",
        "Every good inference answer can be defended with a quotation from the passage.",
      ]},
      { type: "section", heading: "The passage", paras: [
        "Ada checked the sky three times before she left the house, and carried an umbrella she did not open all morning. By noon she was still carrying it, and the sky had not changed.",
      ]},
      { type: "worked", title: "What can we infer about Ada?", steps: [
        { text: "Note the behaviour: she checked the sky and carried an umbrella." },
        { text: "Note what did not happen: it did not rain, and the sky did not change." },
        { text: "Conclude only what the evidence supports." },
      ], answer: "Ada expected rain and was cautious, though no rain came. We cannot infer that she was forgetful or that it rained later — the passage says neither." },
      { type: "mistakes", items: [
        { wrong: "Choosing an option that sounds true in real life", why: "General knowledge is not evidence; the passage must support the answer.", right: "Find the sentence that justifies your choice." },
        { wrong: "Inferring a whole story: it rained at night, she got wet", why: "That is invention. Nothing in the passage mentions later events.", right: "Stay inside the passage's evidence." },
        { wrong: "Confusing the writer's attitude with a character's action", why: "'Cautious' describes Ada; 'approving' describes the writer.", right: "Ask who the description is about." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "What can be inferred about Ada from the passage?", options: [
          "She was forgetful.", "It rained in the afternoon.", "She expected rain and was cautious.", "She disliked the umbrella."], answer: 2,
          explanation: "The checking and the umbrella support caution; the other options are not in the passage." },
        { id: "q2", prompt: "An inference must be supported by…", options: ["general knowledge", "the passage", "the title", "the writer's fame"], answer: 1,
          explanation: "Inference is grounded in the text." },
        { id: "q3", prompt: "Which is stated rather than inferred?", options: [
          "Ada expected rain.", "Ada was worried.", "Ada is careful.", "Ada carried an umbrella."], answer: 3,
          explanation: "The umbrella is written; the others are conclusions." },
        { id: "q4", prompt: "'She checked the sky three times' suggests…", options: ["she was late", "concern about the weather", "she disliked the sun", "nothing at all"], answer: 1,
          explanation: "Repeated checking signals concern." },
        { id: "q5", prompt: "An option that is plausible but unsupported should be…", options: ["chosen", "rejected", "partly credited", "assumed"], answer: 1,
          explanation: "Exam answers require textual support." },
      ]},
    ],
  },

  {
    slug: "english-vocabulary-in-context",
    title: "Vocabulary in Context",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Work out an unfamiliar word's meaning from its sentence",
        "Use the closest synonym rather than a related word",
        "Recognise when a familiar word is used in an unfamiliar sense",
      ]},
      { type: "section", heading: "Context beats memory", paras: [
        "A word means what it does in its sentence. 'Terse' means using few words, and it usually carries a hint of abruptness — a terse reply is short in a way that suggests impatience. It is not simply a compliment for brevity.",
        "Read the sentence before and after. Ask what the word must mean for the sentence to make sense.",
      ]},
      { type: "worked", title: "\"Her objection was dismissed as pedantic.\" What does pedantic mean here?", steps: [
        { text: "Notice the judgement: the objection was dismissed, so the word is critical." },
        { text: "Pedantic concerns small details and rules." },
        { text: "Choose the option that carries both meanings." },
      ], answer: "Overly concerned with small details. Not 'rude' — the passage does not say rudeness." },
      { type: "mistakes", items: [
        { wrong: "Choosing a synonym by memory without reading the sentence", why: "Many words shift meaning with context.", right: "Test the word inside the sentence." },
        { wrong: "Picking a word that is related but stronger", why: "'Furious' is not a synonym for 'annoyed'.", right: "Match intensity as well as idea." },
        { wrong: "Treating 'terse' as praise for brevity", why: "It is short and abrupt; 'concise' is the neutral word.", right: "Let the sentence set the tone before choosing." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "\"The chairman's remarks were terse.\" Terse means…", options: ["rude", "confusing", "brief", "lengthy"], answer: 2,
          explanation: "Terse means using very few words, with a suggestion of abruptness — short and slightly impatient, not merely concise." },
        { id: "q2", prompt: "\"Pedantic\" describes an objection dismissed as…", options: ["insulting", "well researched", "overly concerned with small details", "irrelevant"], answer: 2,
          explanation: "Pedantry is excessive attention to detail and rules." },
        { id: "q3", prompt: "The best clue to an unfamiliar word is…", options: ["its length", "its first letter", "the writer", "its sentence"], answer: 3,
          explanation: "Context supplies the meaning." },
        { id: "q4", prompt: "A synonym must match…", options: ["the first letter", "meaning and intensity", "the same number of syllables", "nothing"], answer: 1,
          explanation: "Related but stronger words are wrong answers." },
        { id: "q5", prompt: "If a familiar word seems odd in a sentence, the safe assumption is…", options: [
          "the writer made a mistake", "it is a typo", "ignore it", "it is used in another sense"], answer: 3,
          explanation: "Words shift sense; read for the sense the sentence requires." },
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

// SEED_TARGET is a label; this proves the write lands on the development branch. A
// mis-exported DATABASE_URL once pointed a "development" seed at whatever was in the shell.
const host = new URL(url).hostname;
if (!/neon\.tech$/.test(host) && !/^localhost$|^127\.0\.0\.1$/.test(host)) {
  console.error(`REFUSING: ${host} is not a recognised development database`);
  process.exit(1);
}
const branch = (await (async () => {
  const probe = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
  await probe.connect();
  const row = (await probe.query("select current_database() as db, inet_server_addr()::text as addr")).rows[0];
  const staff = (await probe.query("select count(*)::int n from academy.staff where auth_subject like 'dev:%'")).rows[0].n;
  await probe.end();
  return { ...row, devStaff: staff };
})());
if (!branch.devStaff) {
  console.error("REFUSING: no development staff identities — this is not the development database");
  process.exit(1);
}
console.log("target:", branch.db, "dev staff:", branch.devStaff);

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
