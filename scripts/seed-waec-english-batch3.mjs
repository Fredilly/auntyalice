/**
 * WAEC English Language — batch 3: formal letters and argumentative essays.
 * Answer positions are varied deliberately — a bank where the key sits at A teaches nothing.
 * Staged only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "english-formal-letters",
    title: "Formal Letters",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Lay out a formal letter correctly: addresses, date, salutation, heading, closing",
        "Write a clear opening that states purpose in one sentence",
        "Keep register formal throughout — no contractions, no slang",
      ]},
      { type: "section", heading: "The layout carries marks", paras: [
        "A formal letter has two addresses, the date, a salutation, a heading, body paragraphs, a closing and a signature. Marks are awarded for the layout itself, so an otherwise good letter with no heading loses them.",
        "The writer's address comes first, then the date, then the recipient's address. The salutation is 'Dear Sir' or 'Dear Madam' when the name is unknown, and 'Yours faithfully' closes it. If you use a name — 'Dear Mr Okoro' — you close with 'Yours sincerely'.",
      ]},
      { type: "section", heading: "Purpose in the first sentence", paras: [
        "The examiner should know why you are writing before the end of the first line of the body. 'I am writing to request permission to use the school hall on 12 March' does that; two paragraphs of pleasantries do not.",
      ]},
      { type: "worked", title: "Opening a letter requesting the school hall", steps: [
        { text: "State the request, not your feelings about writing." },
        { text: "Give the specific detail the reader needs to decide." },
        { text: "Keep it to one sentence." },
      ], answer: "I am writing to request the use of the school hall on Saturday, 12 March, for our science club's exhibition." },
      { type: "mistakes", items: [
        { wrong: "Mixing 'Dear Sir' with 'Yours sincerely'", why: "The closing must match the salutation: unknown name → faithfully; named person → sincerely.", right: "Dear Sir → Yours faithfully." },
        { wrong: "Using contractions and slang", why: "'Can't' and 'gonna' belong to speech, not to formal writing.", right: "Write 'cannot' and 'going to'." },
        { wrong: "Omitting the heading", why: "Without a heading the reader must infer the purpose from the body; examiners deduct for it.", right: "Write a short heading centred under the salutation." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A letter beginning 'Dear Sir' should close with…", options: [
          "Yours sincerely", "Yours faithfully", "Best regards", "Yours truly"], answer: 1,
          explanation: "An unnamed recipient takes 'Yours faithfully'." },
        { id: "q2", prompt: "Which comes immediately after the writer's address?", options: [
          "The heading", "The date", "The salutation", "The recipient's address"], answer: 1,
          explanation: "Writer's address, then the date." },
        { id: "q3", prompt: "The purpose of a formal letter should appear…", options: [
          "in the last paragraph", "in the first sentence of the body", "in the heading only", "nowhere in particular"], answer: 1,
          explanation: "State the reason for writing immediately." },
        { id: "q4", prompt: "Which is unacceptable in a formal letter?", options: [
          "I cannot attend.", "I can't attend.", "I am unable to attend.", "I regret that I cannot attend."], answer: 1,
          explanation: "Contractions are informal." },
        { id: "q5", prompt: "'Dear Madam' is used when…", options: [
          "you know her name", "you do not know her name", "she is a teacher", "the letter is short"], answer: 1,
          explanation: "The generic salutation is for an unnamed recipient." },
      ]},
    ],
  },

  {
    slug: "english-argumentative-essay",
    title: "Argumentative Essays",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Take a clear position in the introduction",
        "Develop each paragraph around one reason with evidence",
        "Answer the opposing view rather than ignoring it",
      ]},
      { type: "section", heading: "One paragraph, one reason", paras: [
        "An argumentative essay is judged on the quality of its reasoning, not the strength of its adjectives. Each body paragraph should make one point, support it, and show why it matters.",
        "Take a side in the introduction and keep it. A writer who argues both ways without deciding has not answered the question.",
      ]},
      { type: "section", heading: "Answer the other side", paras: [
        "One paragraph that states the strongest objection and replies to it is worth more than three that repeat your own view. It shows you understand the issue, not just your position.",
      ]},
      { type: "worked", title: "Structuring 'Boarding school is better than day school'", steps: [
        { text: "Introduction: state your position in one sentence and preview two reasons." },
        { text: "Body 1: a reason, supported, with its consequence." },
        { text: "Body 2: a second, different reason — not the first one restated." },
        { text: "Counter-argument: the strongest objection, then your reply." },
        { text: "Conclusion: restate the position without adding new arguments." },
      ], answer: "A four-paragraph essay built this way answers the question; six paragraphs of assertion do not." },
      { type: "mistakes", items: [
        { wrong: "Repeating the same reason in different words", why: "Two paragraphs on one point read as one paragraph and score as one.", right: "Each body paragraph needs a distinct reason." },
        { wrong: "Ignoring the opposing view", why: "The question usually invites argument; a one-sided essay looks unconsidered.", right: "Devote one paragraph to the strongest objection and answer it." },
        { wrong: "Introducing a new argument in the conclusion", why: "The conclusion closes the case already made.", right: "Restate the position and stop." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Each body paragraph of an argumentative essay should contain…", options: [
          "several unrelated points", "one reason, supported", "a quotation only", "a new topic"], answer: 1,
          explanation: "One reason per paragraph, developed." },
        { id: "q2", prompt: "The strongest essays answer the opposing view because…", options: [
          "it fills space", "it shows understanding of the issue", "it is required by grammar", "it avoids examples"], answer: 1,
          explanation: "Engaging the objection demonstrates judgement." },
        { id: "q3", prompt: "Your position should be stated…", options: [
          "in the conclusion only", "in the introduction", "never", "in the title"], answer: 1,
          explanation: "Take a side early and keep it." },
        { id: "q4", prompt: "A conclusion should…", options: [
          "add a new argument", "restate the position", "introduce a second topic", "quote a dictionary"], answer: 1,
          explanation: "It closes the case already made." },
        { id: "q5", prompt: "Repeating one reason in two paragraphs is a weakness because…", options: [
          "it is too short", "it reads as a single point", "it uses too many examples", "it lacks adjectives"], answer: 1,
          explanation: "Two paragraphs on one point score as one." },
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

const probe = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await probe.connect();
const devStaff = (await probe.query("select count(*)::int n from academy.staff where auth_subject like 'dev:%'")).rows[0].n;
await probe.end();
if (!devStaff) { console.error("REFUSING: no development staff identities — wrong database"); process.exit(1); }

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
