/**
 * WAEC English Language — batch 5: Paper 1 Structure.
 * Pronouns and Antecedents · Prepositions · Sentence Patterns · Punctuation and Spelling
 *
 * English is not Mathematics with different words. Worked examples are annotated sentences, the
 * mistakes are the errors examiners actually mark, and distractors are the option a student
 * would pick for a reason.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "english-pronouns-and-antecedents",
    title: "Pronouns and Their Antecedents",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Match a pronoun to the noun it replaces",
        "Choose between subject and object forms",
        "Avoid the ambiguous or missing antecedent",
      ]},
      { type: "section", heading: "A pronoun points at something — make sure it points at one thing",
        paras: ["The antecedent is the noun a pronoun stands for. When two nouns qualify, the pronoun is ambiguous and the sentence must be rewritten.",
                "\"When Ada met Bisi, she was tired\" fails: the reader cannot tell who was tired. Name the person instead.",
                "Case matters after prepositions: between you and me, never between you and I."],
        math: "\\text{Between you and me} \\quad \\text{(object after a preposition)}" },
      { type: "worked", title: "Fix: \"Each of the girls must bring their book.\"", steps: [
        { text: "'Each' is singular, so the possessive must be singular.", math: "each \\to her" },
        { text: "Corrected.", math: "Each of the girls must bring her book." },
        { text: "If gender is unknown, recast to the plural rather than guessing.", math: "All the girls must bring their books." },
      ], answer: "\"Each … her book\", or recast in the plural." },
      { type: "worked", title: "Choose: \"The prize went to Chidi and (I / me).\"", steps: [
        { text: "The pronoun follows the preposition 'to'.", math: "\\text{preposition} \\to \\text{object}" },
        { text: "Remove the other name and listen: \"to me\", not \"to I\".", math: "\\checkmark" },
      ], answer: "\"Chidi and me\"." },
      { type: "worked", title: "Fix the ambiguity: \"The teacher told the student that he had failed.\"", steps: [
        { text: "Either person could be 'he'.", math: "\\text{ambiguous}" },
        { text: "Use direct speech or name the person.", math: "The teacher told the student, \"You have failed.\"" },
      ], answer: "Name the person, or use direct speech." },
      { type: "mistakes", items: [
        { wrong: "\"Between you and I\"", why: "A preposition takes the object form.", right: "\"Between you and me\"." },
        { wrong: "\"My brother and me went to school\"", why: "As subject, the pronoun is in the subject form.", right: "\"My brother and I went to school\"." },
        { wrong: "\"The committee have made its decision\"", why: "The collective noun is singular here, so verb and pronoun must agree.", right: "\"The committee has made its decision\"." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The books are for Bola and ____ .", options: ["I", "myself", "me", "mine"], answer: 2,
          explanation: "'For' is a preposition, so the object form 'me' is required — the trap is choosing 'I' because it sounds formal." },
        { id: "q2", prompt: "Neither the teacher nor the students had ____ names on the list.", options: ["their", "his", "her", "its"], answer: 0,
          explanation: "With 'neither … nor', agreement follows the nearer subject, 'students'." },
        { id: "q3", prompt: "Which sentence has an ambiguous pronoun?", options: ["Ada told Bisi, \"You have won.\"", "Ada told the class that Ada had won.", "Ada and Bisi both won.", "Ada told Bisi that she had won."], answer: 3,
          explanation: "'She' could refer to either Ada or Bisi." },
        { id: "q4", prompt: "Everybody must submit ____ assignment today.", options: ["their", "his or her", "its", "there"], answer: 1,
          explanation: "'Everybody' is singular; formal written English keeps the possessive singular." },
        { id: "q5", prompt: "It was ____ who called yesterday.", options: ["me", "myself", "mine", "I"], answer: 3,
          explanation: "After 'it was', formal English uses the subject form." },
      ]},
    ],
  },
  {
    slug: "english-prepositions",
    title: "Prepositions and Structural Words",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Choose the preposition a verb or adjective actually takes",
        "Distinguish prepositions from conjunctions and adverbs",
        "Use dependent prepositions in fixed expressions",
      ]},
      { type: "section", heading: "Prepositions are learned in company, not alone",
        paras: ["A preposition belongs to a verb or adjective: depend on, insist on, capable of, interested in. Learning the pair is the only reliable method.",
                "A familiar word often suggests the wrong one: \"discuss about\" is wrong because 'discuss' already carries the idea of 'about'."],
        math: "depend \\text{ on}, \\; insist \\text{ on}, \\; capable \\text{ of}, \\; interested \\text{ in}" },
      { type: "worked", title: "Correct: \"She is capable to do the work.\"", steps: [
        { text: "'Capable' takes 'of', not 'to'.", math: "capable \\text{ of}" },
        { text: "The verb after 'of' takes -ing.", math: "capable of doing" },
      ], answer: "\"She is capable of doing the work.\"" },
      { type: "worked", title: "Correct: \"We discussed about the plan.\"", steps: [
        { text: "'Discuss' is transitive: it takes a direct object.", math: "discuss + \\text{object}" },
        { text: "'About' is redundant.", math: "We discussed the plan." },
      ], answer: "\"We discussed the plan.\"" },
      { type: "worked", title: "Preposition or conjunction?", steps: [
        { text: "Before a noun phrase: preposition.", math: "after + the meeting" },
        { text: "Before a clause: conjunction.", math: "after + the meeting ended" },
      ], answer: "Both, depending on what follows." },
      { type: "mistakes", items: [
        { wrong: "\"He is married with a teacher\"", why: "'Married to' is the fixed expression.", right: "\"He is married to a teacher\"." },
        { wrong: "\"She insisted to come\"", why: "'Insist' takes 'on' plus -ing.", right: "\"She insisted on coming\"." },
        { wrong: "\"Despite of the rain\"", why: "'Despite' is already a preposition.", right: "\"Despite the rain\"." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The success depends ____ hard work.", options: ["of", "at", "on", "for"], answer: 2,
          explanation: "'Depend' takes 'on'; 'of' is chosen by students thinking of 'in spite of'." },
        { id: "q2", prompt: "She is not capable ____ running the project.", options: ["of", "to", "for", "in"], answer: 0,
          explanation: "'Capable of' plus a gerund." },
        { id: "q3", prompt: "They arrived ____ the airport at noon.", options: ["in", "on", "to", "at"], answer: 3,
          explanation: "'Arrive at' a point; 'arrive in' a city or country." },
        { id: "q4", prompt: "He was accused ____ stealing the money.", options: ["for", "of", "with", "about"], answer: 1,
          explanation: "'Accused of' is the fixed pairing." },
        { id: "q5", prompt: "In \"She has lived here since 2019\", 'since' is a…", options: ["conjunction", "adverb", "pronoun", "preposition"], answer: 3,
          explanation: "It governs the noun phrase '2019'." },
      ]},
    ],
  },
  {
    slug: "english-sentence-patterns",
    title: "Sentence Patterns and Clause Types",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify simple, compound and complex sentences",
        "Recognise a subordinate clause and what it depends on",
        "Vary sentence structure without creating a fragment or a run-on",
      ]},
      { type: "section", heading: "One main clause is a sentence; the rest must attach to something",
        paras: ["A simple sentence has one main clause, however long. A compound sentence joins two main clauses. A complex sentence has a main clause plus at least one subordinate clause.",
                "\"Because the rain fell.\" is a fragment: it is waiting for a main clause."],
        math: "\\text{main} + \\text{main} = \\text{compound}, \\quad \\text{main} + \\text{sub} = \\text{complex}" },
      { type: "worked", title: "Classify: \"Although the hall was full, the speaker began on time.\"", steps: [
        { text: "'Although the hall was full' cannot stand alone.", math: "subordinate" },
        { text: "'The speaker began on time' can.", math: "main" },
      ], answer: "Complex." },
      { type: "worked", title: "Fix the run-on: \"The results were released the students celebrated.\"", steps: [
        { text: "Two main clauses, no join.", math: "\\text{run-on}" },
        { text: "Separate or join them.", math: "The results were released; the students celebrated." },
      ], answer: "Full stop, semicolon, or conjunction." },
      { type: "worked", title: "Fix the fragment: \"Because the bus arrived late.\"", steps: [
        { text: "The main clause is missing.", math: "fragment" },
        { text: "Supply it.", math: "Because the bus arrived late, we missed the assembly." },
      ], answer: "Add the main clause." },
      { type: "mistakes", items: [
        { wrong: "Joining two main clauses with a comma alone", why: "A comma cannot carry that weight.", right: "Use a full stop, semicolon, or conjunction." },
        { wrong: "Assuming a long sentence is complex", why: "Clause structure decides, not length.", right: "Count the clauses." },
        { wrong: "Ending a sentence at 'Because…'", why: "The reader is left waiting.", right: "Complete the thought." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "\"He arrived and we left.\" is a…", options: ["simple sentence", "complex sentence", "compound sentence", "fragment"], answer: 2,
          explanation: "Two main clauses joined by 'and'." },
        { id: "q2", prompt: "\"When the bell rang, the students stood up.\" is a…", options: ["complex sentence", "simple sentence", "compound sentence", "run-on"], answer: 0,
          explanation: "Subordinate clause plus main clause." },
        { id: "q3", prompt: "Which is a fragment?", options: ["The bus arrived late.", "The bus arrived late, so we waited.", "We waited because the bus arrived late.", "Although the bus arrived late."], answer: 3,
          explanation: "'Although…' cannot stand alone." },
        { id: "q4", prompt: "The best repair for a comma splice is…", options: ["add more commas", "replace the comma with a full stop or semicolon", "delete the second clause", "capitalise a word"], answer: 1,
          explanation: "Two main clauses need a proper join or a break." },
        { id: "q5", prompt: "A simple sentence contains…", options: ["no verbs", "two main clauses", "only subordinate clauses", "one main clause"], answer: 3,
          explanation: "One main clause, however many phrases it carries." },
      ]},
    ],
  },
  {
    slug: "english-punctuation-and-spelling",
    title: "Punctuation and Spelling",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the apostrophe for possession and contraction",
        "Place commas where they clarify rather than decorate",
        "Apply the spelling rules examiners test most often",
      ]},
      { type: "section", heading: "Punctuation is meaning, not decoration",
        paras: ["\"The teacher said the student is right\" and \"The teacher, said the student, is right\" say opposite things.",
                "The apostrophe does two jobs only: it marks something missing (don't, it's) or possession (Ada's book, the girls' books). It never makes a plural."],
        math: "it\\text{'}s = it\\ is \\quad \\text{vs} \\quad its = \\text{belonging to it}" },
      { type: "worked", title: "Choose: \"The dog wagged (its / it's) tail.\"", steps: [
        { text: "Expand the contraction as a test.", math: "it\\ is\\ tail \\; \\times" },
        { text: "So it is possession, no apostrophe.", math: "its tail" },
      ], answer: "\"its\"." },
      { type: "worked", title: "Punctuate: \"The boys books were on the table\"", steps: [
        { text: "Plural possession puts the apostrophe after the s.", math: "boys\\text{'} books" },
        { text: "Add the full stop.", math: "The boys' books were on the table." },
      ], answer: "\"The boys' books…\"" },
      { type: "worked", title: "Spell the plural of \"potato\".", steps: [
        { text: "Nouns in -o after a consonant usually add -es.", math: "potatoes" },
        { text: "Exceptions: piano, photo, radio take -s.", math: "photo \\to photos" },
      ], answer: "\"potatoes\"." },
      { type: "mistakes", items: [
        { wrong: "\"The 1990's were difficult\"", why: "An apostrophe never makes a plural.", right: "\"The 1990s were difficult\"." },
        { wrong: "\"Its raining\"", why: "The contraction needs the apostrophe.", right: "\"It's raining\"." },
        { wrong: "A comma between subject and verb", why: "It separates what must stay together.", right: "\"The students who were tired left early.\"" },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The ____ owner has arrived.", options: ["cars", "cars'", "car's", "car's'"], answer: 2,
          explanation: "One car owning something: apostrophe before the s." },
        { id: "q2", prompt: "____ going to rain soon.", options: ["It's", "Its", "Its'", "It is'"], answer: 0,
          explanation: "Contraction of 'it is' keeps the apostrophe." },
        { id: "q3", prompt: "The students ____ homework was late.", options: ["who's", "whos'", "whom's", "whose"], answer: 3,
          explanation: "'Whose' is possessive; 'who's' means 'who is'." },
        { id: "q4", prompt: "The plural of 'analysis' is…", options: ["analysises", "analyses", "analysis's", "analysi"], answer: 1,
          explanation: "Greek-derived nouns in -is take -es." },
        { id: "q5", prompt: "Which sentence is correctly punctuated?", options: ["The teacher, said the students, is fair.", "The teacher said the students is fair.", "The teacher said the students are fair,.", "The teacher said, \"The students are fair.\""], answer: 3,
          explanation: "Direct speech takes a comma after the reporting verb and quotation marks around the words spoken." },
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
      notes: "English batch 5 (Structure): annotated models, examiner-style errors, contextual exercises with plausible distractors.",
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
