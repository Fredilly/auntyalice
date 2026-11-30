/**
 * WAEC English Language — batch 4: concord and tense.
 * New content carries an explicit `subject` field; nothing here relies on slug inference.
 * Staged only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });
const SUBJECT = "english";

const LESSONS = [
  {
    slug: "english-concord",
    title: "Concord: Making Subjects and Verbs Agree",
    subject: SUBJECT,
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Match a verb to its subject in number",
        "Handle the traps: intervening phrases, collective nouns, 'one of those who', neither/nor",
        "Correct concord errors without changing meaning",
      ]},
      { type: "section", heading: "Find the real subject", paras: [
        "The verb agrees with the subject, not with the nearest noun. A phrase between them changes nothing.",
        "'The box of pencils is on the table' — the subject is the box, so the verb is singular. Students lose marks by matching 'is' to 'pencils'.",
      ]},
      { type: "section", heading: "The standard traps", paras: [
        "**Neither… nor** takes the number of the nearer subject: 'Neither the teacher nor the students were ready.'",
        "**Collective nouns** are singular when acting as one body: 'The committee has decided.'",
        "**One of those who** takes a plural verb in the relative clause: 'She is one of the girls who were chosen.'",
        "**Each, either, everybody** are singular: 'Each of the boys has a book.'",
      ]},
      { type: "worked", title: "\"The list of items ___ on the desk.\"", steps: [
        { text: "Find the subject: the list, not the items." },
        { text: "The list is singular." },
        { text: "Choose the singular verb." },
      ], answer: "\"The list of items is on the desk.\" The phrase 'of items' is not the subject." },
      { type: "mistakes", items: [
        { wrong: "Agreeing with the nearest noun", why: "Prepositional phrases sit between subject and verb and do not change its number.", right: "Remove the phrase and read the sentence again." },
        { wrong: "Making 'everybody' plural", why: "Indefinite pronouns such as everybody, nobody, each take singular verbs.", right: "'Everybody has finished.'" },
        { wrong: "Using a singular verb after 'neither… nor' with a plural nearer subject", why: "The nearer subject governs the verb.", right: "'Neither the teacher nor the students were ready.'" },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "Choose the correct sentence.",
                            "options": [
                                      "The box of pencils is on the table.",
                                      "The box of pencils are on the table.",
                                      "The box of pencils were on the table.",
                                      "The box of pencils have been on the table."
                            ],
                            "answer": 0,
                            "explanation": "The subject is 'the box' (singular); 'of pencils' does not change it."
                  },
                  {
                            "id": "q2",
                            "prompt": "\"Neither the teacher nor the students ___ ready.\"",
                            "options": [
                                      "was",
                                      "were",
                                      "is",
                                      "has been"
                            ],
                            "answer": 1,
                            "explanation": "With neither…nor the nearer subject — students — governs: were."
                  },
                  {
                            "id": "q3",
                            "prompt": "\"Each of the boys ___ a book.\"",
                            "options": [
                                      "have",
                                      "were having",
                                      "has",
                                      "are having"
                            ],
                            "answer": 2,
                            "explanation": "'Each' is singular, so 'has'."
                  },
                  {
                            "id": "q4",
                            "prompt": "\"She is one of the girls who ___ chosen.\"",
                            "options": [
                                      "was",
                                      "is",
                                      "has",
                                      "were"
                            ],
                            "answer": 3,
                            "explanation": "The relative clause refers to 'girls', which is plural."
                  },
                  {
                            "id": "q5",
                            "prompt": "\"The committee ___ decided.\"",
                            "options": [
                                      "has",
                                      "have",
                                      "were",
                                      "are"
                            ],
                            "answer": 0,
                            "explanation": "Acting as one body, a collective noun takes a singular verb."
                  }
        ]},
    ],
  },

  {
    slug: "english-tenses",
    title: "Tense: Choosing the Right Time",
    examTracks: ["waec"],
    subject: SUBJECT,
    blocks: [
      { type: "objectives", items: [
        "Choose between simple past and present perfect on evidence in the sentence",
        "Use past perfect for the earlier of two past actions",
        "Keep tense consistent within a passage",
      ]},
      { type: "section", heading: "Past or present perfect?", paras: [
        "Simple past names a finished time: 'I wrote the letter yesterday.' Present perfect links the past to now and never takes a finished-time marker: 'I have written the letter.'",
        "'Yesterday', 'last year', 'in 1999' force simple past. 'Since', 'for', 'already', 'just', 'ever' point to present perfect.",
      ]},
      { type: "section", heading: "Two pasts in one sentence", paras: [
        "When one past action happened before another, the earlier one takes the past perfect: 'The rain had stopped before we left.'",
        "Keep the tense of a narrative consistent; shifting from past to present mid-paragraph reads as carelessness, and examiners penalise it.",
      ]},
      { type: "worked", title: "\"By the time the bell rang, the students ___ the hall.\"", steps: [
        { text: "Two past events: leaving the hall, and the bell ringing." },
        { text: "Leaving happened first." },
        { text: "The earlier past takes the past perfect." },
      ], answer: "\"By the time the bell rang, the students had left the hall.\"" },
      { type: "mistakes", items: [
        { wrong: "Using present perfect with a finished time", why: "'I have seen him yesterday' mixes a link-to-now tense with a closed time marker.", right: "'I saw him yesterday.'" },
        { wrong: "Using simple past for the earlier of two past actions", why: "The order of events becomes ambiguous.", right: "Use the past perfect for the earlier action." },
        { wrong: "Shifting tense mid-narrative", why: "It reads as a grammatical error and disrupts the reader.", right: "Pick a tense and hold it." },
      ]},
      { type: "practice", questions: [
                  {
                            "id": "q1",
                            "prompt": "\"I ___ him yesterday.\"",
                            "options": [
                                      "saw",
                                      "have seen",
                                      "had seen",
                                      "have been seeing"
                            ],
                            "answer": 0,
                            "explanation": "'Yesterday' is a finished time, so simple past."
                  },
                  {
                            "id": "q2",
                            "prompt": "\"She ___ in Kano since 2019.\"",
                            "options": [
                                      "lives",
                                      "has lived",
                                      "lived",
                                      "had lived"
                            ],
                            "answer": 1,
                            "explanation": "'Since' links the past to now: present perfect."
                  },
                  {
                            "id": "q3",
                            "prompt": "\"The rain ___ before we left.\"",
                            "options": [
                                      "stopped",
                                      "has stopped",
                                      "had stopped",
                                      "stops"
                            ],
                            "answer": 2,
                            "explanation": "The earlier of two past actions takes the past perfect."
                  },
                  {
                            "id": "q4",
                            "prompt": "Which is wrong?",
                            "options": [
                                      "They arrived last night.",
                                      "They had arrived before dark.",
                                      "They were arriving as we left.",
                                      "They have arrived last night."
                            ],
                            "answer": 3,
                            "explanation": "Present perfect cannot take 'last night'."
                  },
                  {
                            "id": "q5",
                            "prompt": "In a narrative written in the past, a switch to the present is…",
                            "options": [
                                      "an error",
                                      "always correct",
                                      "required",
                                      "a style choice only in poetry"
                            ],
                            "answer": 0,
                            "explanation": "Tense should stay consistent."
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
      title: lesson.title, slug: lesson.slug, subject: lesson.subject, examTracks: lesson.examTracks, videoId: null,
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
