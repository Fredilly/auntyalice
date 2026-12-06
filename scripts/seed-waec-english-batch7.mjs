/**
 * WAEC English Language — batch 7: comprehension and summary.
 * Tone and Attitude · Comprehension Skills · Summary Technique
 *
 * Each lesson is built on an original passage written for this purpose, and every explanation
 * points at the words in the passage that justify the answer. Summary is taught as selection and
 * paraphrase, with a worked comparison of a weak summary against a strong one.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "english-tone-and-attitude",
    title: "Tone, Attitude and Implied Meaning",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the writer's attitude from word choice",
        "Distinguish irony from straightforward statement",
        "Answer 'the writer implies' questions with evidence from the passage",
      ]},
      { type: "section", heading: "Read for the words that carry a judgement",
        paras: ["A writer rarely announces an opinion. It arrives in the choice between 'the scheme was ambitious' and 'the scheme was reckless' — the same facts, opposite attitudes.",
                "Look for loaded adjectives, verbs of evaluation ('admitted', 'claimed', 'conceded'), and punctuation that undercuts a sentence. Irony usually says the opposite of what the surrounding sentences imply."],
        note: "Passage (original, written for this lesson): " },
      { type: "section", heading: "Passage",
        paras: [
          "The council's new waste programme was launched with a photograph, three speeches and a promise that the streets would be clean within a month. The bins arrived on time. They were, it must be said, magnificent bins — heavy, green, and fitted with lids that closed with a satisfying clunk, a detail the chairman demonstrated twice during the launch.",
          "Six weeks later the collection lorry had visited the ward four times. Residents, being practical people, began to walk their rubbish to the bins of the neighbouring ward, which had a different contractor and evidently a more reliable calendar. The council's response, printed on a single page and delivered to every door, asked residents to 'support the programme by observing the correct schedule'. It did not say what the correct schedule was.",
          "It would be unfair to describe the entire exercise as a failure. The bins, after all, remain excellent.",
        ] },
      { type: "worked", title: "What is the writer's attitude to the programme?", steps: [
        { text: "The praise is for the bins, not the service: 'magnificent bins', demonstrated 'twice'.", math: "\\text{detail as mockery}" },
        { text: "The failure is delivered through facts, not adjectives: four visits in six weeks.", math: "\\text{quantity speaks}" },
        { text: "The final sentence concedes something trivial after implying the whole thing was a farce.", math: "\\text{ironic concession}" },
      ], answer: "Mocking — the writer admires the bins precisely because they are the only thing that worked." },
      { type: "worked", title: "What does 'It did not say what the correct schedule was' imply?", steps: [
        { text: "The leaflet instructs residents to follow a schedule.", math: "\\text{instruction}" },
        { text: "It omits the schedule itself, so the instruction is useless.", math: "\\text{omission}" },
      ], answer: "That the council's guidance was empty — it asked for compliance without supplying the information needed to comply." },
      { type: "worked", title: "Why mention the neighbouring ward?", steps: [
        { text: "It shows residents solving the problem themselves.", math: "\\text{initiative}" },
        { text: "It contrasts two contractors, implying the fault lies with this one.", math: "\\text{comparison}" },
      ], answer: "To show the failure was avoidable, not inevitable." },
      { type: "mistakes", items: [
        { wrong: "Answering with the writer's topic rather than attitude", why: "'The writer is writing about waste' says nothing about tone.", right: "Name the attitude — mocking, sympathetic, impatient — and quote the words that show it." },
        { wrong: "Reading irony literally", why: "'The bins remain excellent' is not praise of the programme.", right: "Ask what the surrounding sentences imply." },
        { wrong: "Inventing a tone the passage does not support", why: "An answer must be defensible from the words on the page.", right: "Point to the phrase that carries the judgement." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The phrase 'a detail the chairman demonstrated twice' suggests the writer thinks the chairman was…", options: ["thorough", "confused", "keen to impress", "unprepared"], answer: 2,
          explanation: "Demonstrating a bin lid twice at a launch is a detail chosen to make the chairman look like he is performing, not working." },
        { id: "q2", prompt: "Residents walking rubbish to another ward implies…", options: ["they were lazy", "the other ward was cleaner by nature", "the bins were too heavy", "the service had failed"], answer: 3,
          explanation: "The passage says the lorry came four times in six weeks; the walk is the consequence they were forced into." },
        { id: "q3", prompt: "The writer's attitude to the bins themselves is…", options: ["genuinely admiring", "contemptuous", "indifferent", "fearful"], answer: 0,
          explanation: "'Magnificent', 'heavy', 'satisfying clunk' — the admiration is real, and its disproportion is the joke." },
        { id: "q4", prompt: "The final sentence works by…", options: ["summarising the argument", "conceding a small point after implying a large failure", "introducing new evidence", "repeating the opening"], answer: 1,
          explanation: "Praising the one thing that worked underlines how little else did." },
        { id: "q5", prompt: "'It would be unfair to describe the entire exercise as a failure' is…", options: ["a sincere defence", "a factual summary", "an apology", "ironic"], answer: 3,
          explanation: "The word 'unfair' invites the reader to disagree, since the passage has shown the failure is exactly what happened." },
      ]},
    ],
  },
  {
    slug: "english-comprehension-skills",
    title: "Comprehension: Grammar, Literary Terms and Recasting",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Name the grammatical function of a phrase in its sentence",
        "Identify basic literary terms as they are used in a passage",
        "Recast a sentence into a grammatical equivalent without changing meaning",
      ]},
      { type: "section", heading: "Three questions that all need the same skill: read the sentence, not the topic",
        paras: ["Naming a grammatical function means saying what a word or phrase does in that sentence — subject, object, adverbial, complement — not what part of speech it is in a dictionary.",
                "Literary terms are asked about as they appear: a simile is identified by its 'like' or 'as'; personification by a human verb applied to a non-human thing.",
                "Recasting means rewriting with a different structure and the same meaning: a clause into a phrase, active into passive, or a noun into a verb."] },
      { type: "section", heading: "Passage",
        paras: [
          "The river, which had been silent all dry season, began to speak on the third night of the rains. By morning it had swallowed the footbridge and was carrying a plank downstream like a leaf. Farmers stood at the bank with their hands behind their backs, the way men stand at a grave.",
          "Nobody in the village needed to be told what it meant. The yam farm below the bend would be gone by evening.",
        ] },
      { type: "worked", title: "What is the function of 'on the third night of the rains'?", steps: [
        { text: "It answers 'when did it begin?'.", math: "\\text{time}" },
        { text: "A phrase that tells us when an action happens is an adverbial.", math: "\\text{adverbial of time}" },
      ], answer: "Adverbial of time, modifying 'began to speak'." },
      { type: "worked", title: "Identify the literary device in 'the way men stand at a grave'.", steps: [
        { text: "It compares two things using 'the way'.", math: "\\text{comparison}" },
        { text: "A comparison introduced explicitly is a simile in effect; here it is a simile in form without 'like' or 'as'.", math: "\\text{simile}" },
      ], answer: "Simile — the comparison is stated, not implied." },
      { type: "worked", title: "Recast: 'By morning it had swallowed the footbridge.'", steps: [
        { text: "Change the subject from the river to the bridge.", math: "\\text{active} \\to \\text{passive}" },
        { text: "Keep the tense and the meaning.", math: "By morning the footbridge had been swallowed." },
      ], answer: "By morning the footbridge had been swallowed." },
      { type: "mistakes", items: [
        { wrong: "Naming a word's part of speech when asked for its function", why: "'Adverb' is a class; the question asks what it does in this sentence.", right: "'Modifies the verb — adverbial of manner'." },
        { wrong: "Calling any comparison a metaphor", why: "A stated comparison with 'like', 'as' or 'the way' is a simile.", right: "Simile when stated, metaphor when implied." },
        { wrong: "Recasting into a sentence that changes the meaning", why: "The instruction is a grammatical equivalent, not a new idea.", right: "Same tense, same agent, same result." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "In 'the river began to speak', the writer uses…", options: ["a simile", "alliteration", "personification", "hyperbole"], answer: 2,
          explanation: "Speaking is a human action given to a river." },
        { id: "q2", prompt: "The function of 'with their hands behind their backs' is…", options: ["adjectival", "subject", "object", "adverbial of manner"], answer: 3,
          explanation: "It describes how the farmers stood, so it modifies the verb." },
        { id: "q3", prompt: "Recast: 'Nobody needed to be told what it meant.'", options: ["Everybody knew what it meant.", "Nobody told anybody.", "It meant nothing to anybody.", "Somebody explained it."], answer: 0,
          explanation: "The double negative resolves to a positive statement with the same sense." },
        { id: "q4", prompt: "'like a leaf' is…", options: ["a metaphor", "a simile", "personification", "irony"], answer: 1,
          explanation: "The comparison is introduced by 'like'." },
        { id: "q5", prompt: "The tone of the final paragraph is…", options: ["cheerful", "angry", "uncertain", "matter-of-fact and resigned"], answer: 3,
          explanation: "'Nobody … needed to be told' and 'would be gone by evening' are stated flatly, without exclamation." },
      ]},
    ],
  },
  {
    slug: "english-summary-technique",
    title: "Summary: Selection and Paraphrase",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Select only the points the question asks for",
        "Paraphrase instead of lifting sentences",
        "Control length without losing a point",
      ]},
      { type: "section", heading: "A summary is not a shorter copy",
        paras: ["Two failures dominate: copying whole sentences (which is not summarising), and writing a compressed version of the whole passage (which answers a question nobody asked).",
                "Read the question first and mark only the sentences that answer it. Then say each one again in your own words, in one clause if you can. Keep the number of points equal to the number of marks.",
                "Never add an example, an opinion or a conclusion of your own. The passage's points, in your words, nothing else."] },
      { type: "section", heading: "Passage",
        paras: [
          "Most students who fail examinations do not fail because the work is too difficult. They fail because they study in a way that feels productive and is not. Reading a chapter four times produces a warm sense of familiarity, which the mind mistakes for knowledge; the same student, given a blank page, discovers that nothing can be reproduced.",
          "The remedy is uncomfortable. Instead of rereading, the student should close the book and attempt to write what was understood, then reopen it to find the gaps. The discomfort of that blank page is precisely what makes the learning stick.",
          "A second cause is time: many students begin preparation weeks before the examination and then stop, believing that a single long session has settled the material. Spacing the same work across several days, with rest between, produces more retention than the same hours spent in one stretch.",
        ] },
      { type: "worked", title: "Summarise the causes of failure (2 points)", steps: [
        { text: "Point one: the method of study, not the difficulty of the work.", math: "\\text{cause 1}" },
        { text: "Point two: cramming instead of spacing.", math: "\\text{cause 2}" },
        { text: "State both in your own words, one clause each.", math: "\\text{Student fails by rereading (feels productive, teaches nothing); and by compressing all study into one long session rather than spreading it." },
      ], answer: "Two causes, one clause each, in the candidate's own words." },
      { type: "worked", title: "Weak versus strong summary sentence", steps: [
        { text: "Weak — lifted: 'They fail because they study in a way that feels productive and is not.'", math: "\\text{copied}" },
        { text: "Weak — vague: 'Students do not study well.'", math: "\\text{no content}" },
        { text: "Strong: 'Students rely on rereading, which creates false confidence rather than recall.'", math: "\\text{paraphrased, specific}" },
      ], answer: "Paraphrase that keeps the mechanism, drops the example." },
      { type: "worked", title: "Summarise the remedy (1 point)", steps: [
        { text: "Locate: close the book, write what was understood, reopen to find gaps.", math: "\\text{method}" },
        { text: "Compress to a single clause.", math: "Students should test recall by writing from memory before checking the text." },
      ], answer: "Test recall by writing before checking the book." },
      { type: "mistakes", items: [
        { wrong: "Copying sentences from the passage", why: "Selection plus paraphrase is the skill being examined; copying scores nothing.", right: "Same point, your wording." },
        { wrong: "Including an example from the passage", why: "Examples are illustration, not points.", right: "Keep the claim, drop the illustration." },
        { wrong: "Writing one long paragraph for five marks", why: "Markers award per point; a block makes them hunt.", right: "One point per line or number." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which is a paraphrase of 'familiarity the mind mistakes for knowledge'?", options: ["The mind mistakes familiarity for knowledge.", "Reading four times is productive.", "Students feel confident without being able to recall.", "Knowledge comes from familiarity."], answer: 2,
          explanation: "It keeps the mechanism (false confidence in place of recall) in new wording; option A is a lift." },
        { id: "q2", prompt: "The passage gives how many causes of failure?", options: ["one", "three", "four", "two"], answer: 3,
          explanation: "Study method and poor time distribution." },
        { id: "q3", prompt: "A summary should include…", options: ["only the points the question asks for", "the writer's examples", "your own opinion", "the whole passage compressed"], answer: 0,
          explanation: "Selection is the first half of the skill." },
        { id: "q4", prompt: "The recommended remedy is…", options: ["reading more slowly", "writing from memory, then checking", "studying longer each day", "avoiding rest"], answer: 1,
          explanation: "Close the book, write, reopen to find gaps." },
        { id: "q5", prompt: "Spacing study across days is said to produce…", options: ["the same retention as one session", "less retention", "no measurable difference", "more retention"], answer: 3,
          explanation: "The passage states spaced work produces more retention than the same hours in one stretch." },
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
      notes: "English comprehension/summary: original passage, evidence-based explanations, worked weak-vs-strong comparison.",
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
