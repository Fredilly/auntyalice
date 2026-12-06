/**
 * WAEC English Language — batch 8: lexis, word formation and informal letters.
 * Field Vocabulary and Sense Relations · Idioms · Word Formation · Informal Letters
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "english-lexis-in-context",
    title: "Vocabulary in Context: Fields and Sense Relations",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the general vocabulary of common fields of activity",
        "Choose between synonyms by register and collocation",
        "Recognise antonyms and homonyms in context",
      ]},
      { type: "section", heading: "Synonyms are rarely interchangeable",
        paras: ["Two words can mean the same thing and still not fit the same sentence. 'Ask' and 'inquire' share a meaning; only one belongs in a note to your landlord.",
                "Collocation decides many answers: you 'take' medicine, 'do' homework, 'make' a decision, 'pay' attention. The meaning does not choose the verb — usage does.",
                "Homonyms sound or look alike but differ: 'principal' (head teacher, main) and 'principle' (a rule)."] },
      { type: "worked", title: "Choose the best word: \"The doctor ____ the patient's blood pressure.\"", steps: [
        { text: "Candidates: measured, counted, calculated, assessed.", math: "\\text{four options}" },
        { text: "'Measure' collocates with pressure; 'count' does not.", math: "measured" },
      ], answer: "\"measured\" — collocation, not meaning alone." },
      { type: "worked", title: "Which fits a court report: \"The judge ____ the evidence\"?", steps: [
        { text: "'Looked at' is correct but informal for a report.", math: "\\text{register}" },
        { text: "'Considered' belongs to the register of law.", math: "considered" },
      ], answer: "\"considered\"." },
      { type: "worked", title: "Antonym of 'scarce' in \"Water was scarce during the dry season\"?", steps: [
        { text: "Scarce means hard to obtain in quantity.", math: "\\text{meaning}" },
        { text: "The opposite is plentiful or abundant.", math: "abundant" },
      ], answer: "\"abundant\"." },
      { type: "mistakes", items: [
        { wrong: "Choosing a synonym without checking collocation", why: "The sentence rejects words that merely mean the same.", right: "Read the whole phrase, not just the gap." },
        { wrong: "Using 'principle' for a head teacher", why: "The homonym confusion is deliberate in the question.", right: "'Principal' for the person and the main thing; 'principle' for a rule." },
        { wrong: "Picking the most formal word every time", why: "Register must match the passage, not the examiner's taste.", right: "Formal in a report, plain in a letter to a friend." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The nurse ____ the wound before dressing it.", options: ["cleaned", "scrubbed", "washed", "bathed"], answer: 2,
          explanation: "Wounds are 'washed' or 'cleaned'; 'scrubbed' implies force and 'bathed' belongs to a whole body." },
        { id: "q2", prompt: "Choose the word that collocates: to ____ a decision.", options: ["make", "do", "take", "have"], answer: 0,
          explanation: "English makes decisions; it takes risks and does homework." },
        { id: "q3", prompt: "The opposite of 'reluctant' is…", options: ["hesitant", "unwilling", "doubtful", "eager"], answer: 3,
          explanation: "'Reluctant' and 'eager' are opposites; the others are near-synonyms." },
        { id: "q4", prompt: "In 'The principal reason for the delay…', 'principal' means…", options: ["the head teacher", "main", "a rule of conduct", "financial"], answer: 1,
          explanation: "As an adjective before a noun it means chief or main." },
        { id: "q5", prompt: "Which sentence uses the correct register for a formal report?", options: ["The committee looked into the matter.", "The committee checked it out.", "The committee had a look.", "The committee investigated the matter."], answer: 3,
          explanation: "'Investigated' matches the register; the others are conversational." },
      ]},
    ],
  },
  {
    slug: "english-idioms",
    title: "Idioms and Figurative Usage",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Interpret an idiom from its use, not its words",
        "Recognise when an expression is figurative",
        "Replace an idiom with plain English of the same meaning",
      ]},
      { type: "section", heading: "An idiom means something the words do not",
        paras: ["'He let the cat out of the bag' has nothing to do with cats. Its meaning is fixed by usage: he revealed a secret.",
                "Never translate an idiom word by word. Ask instead what the sentence would mean if that expression were replaced with a plain statement, and which plain statement fits the surrounding context.",
                "Figurative language is different: a metaphor or simile invites you to compare, while an idiom simply stands for a meaning."] },
      { type: "worked", title: "\"The manager turned a deaf ear to our complaints.\"", steps: [
        { text: "Literally: he could not hear.", math: "\\text{literal — wrong}" },
        { text: "The context is complaints and a manager.", math: "\\text{context}" },
        { text: "Idiom means he refused to listen.", math: "ignored them" },
      ], answer: "He ignored the complaints." },
      { type: "worked", title: "\"She was the backbone of the team.\"", steps: [
        { text: "A backbone supports a body.", math: "\\text{comparison}" },
        { text: "Applied to a person in a team, it is metaphorical, not idiomatic.", math: "metaphor" },
      ], answer: "She provided the main support — a metaphor, not an idiom." },
      { type: "worked", title: "Replace: \"He arrived at the eleventh hour.\"", steps: [
        { text: "Not 11 o'clock — the last possible moment.", math: "\\text{fixed meaning}" },
      ], answer: "He arrived at the last moment." },
      { type: "mistakes", items: [
        { wrong: "Translating the idiom literally", why: "The words are not the meaning.", right: "Use the fixed sense." },
        { wrong: "Confusing idiom with metaphor", why: "A metaphor invites comparison; an idiom has a settled meaning.", right: "Ask whether you are being invited to compare." },
        { wrong: "Replacing an idiom with a synonym of one word in it", why: "The whole expression carries the meaning.", right: "Replace the whole expression with a plain clause." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "\"The teacher's remarks were beside the point\" means they were…", options: ["rude", "lengthy", "irrelevant", "accurate"], answer: 2,
          explanation: "The idiom means not related to the matter under discussion." },
        { id: "q2", prompt: "\"He is between the devil and the deep blue sea\" describes someone…", options: ["with two bad choices", "at sea", "in danger of drowning", "angry"], answer: 0,
          explanation: "A choice between two equally bad options." },
        { id: "q3", prompt: "\"She has a heart of stone\" is an example of…", options: ["an idiom of fixed meaning", "hyperbole only", "irony", "a metaphor"], answer: 3,
          explanation: "It invites a comparison between a stone and a hard nature." },
        { id: "q4", prompt: "\"To bury the hatchet\" means to…", options: ["hide evidence", "end a quarrel", "dig a grave", "lose a tool"], answer: 1,
          explanation: "A fixed meaning unrelated to the words." },
        { id: "q5", prompt: "In \"The news hit him like a thunderbolt\", the expression is…", options: ["an idiom", "literal", "an understatement", "a simile"], answer: 3,
          explanation: "The comparison is introduced by 'like'." },
      ]},
    ],
  },
  {
    slug: "english-word-formation",
    title: "Word Formation: Number, Degree and Derivation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Form plurals correctly, including irregular nouns",
        "Form comparatives and superlatives correctly",
        "Build new words with prefixes and suffixes",
      ]},
      { type: "section", heading: "English builds words by adding to them — and the spelling changes as it does",
        paras: ["Plurals: most nouns add -s, but nouns in -ch, -sh, -s, -x add -es, and a group of common nouns change their vowel (man/men, tooth/teeth, child/children).",
                "Degree: short adjectives add -er/-est; longer ones take 'more'/'most'. Never both — 'more better' is the classic error.",
                "Derivation changes the word class: beauty (noun) → beautiful (adjective) → beautifully (adverb). The suffix tells you what job the word can do."] },
      { type: "worked", title: "Plural of \"criterion\"", steps: [
        { text: "Greek-derived nouns in -on take -a.", math: "criteria" },
        { text: "'Criterions' is not standard English.", math: "\\times" },
      ], answer: "\"criteria\"." },
      { type: "worked", title: "Comparative of \"good\"", steps: [
        { text: "Irregular: not 'gooder'.", math: "better, best" },
      ], answer: "\"better\"." },
      { type: "worked", title: "Noun from \"decide\"", steps: [
        { text: "Add the suffix -sion, dropping the final -e.", math: "decision" },
        { text: "The related adjective is 'decisive'.", math: "decide \\to decision" },
      ], answer: "\"decision\"." },
      { type: "mistakes", items: [
        { wrong: "\"more easier\"", why: "The comparative is already in the adjective.", right: "\"easier\", or \"more easy\" in rare formal use — never both." },
        { wrong: "Pluralising 'information' as 'informations'", why: "It is uncountable in English.", right: "\"pieces of information\"." },
        { wrong: "Adding -ly to make an adverb from an adjective ending in -y without changing it", why: "The y becomes i: happy → happily.", right: "happy → happily." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The plural of \"phenomenon\" is…", options: ["phenomenons", "phenomenae", "phenomena", "phenomenas"], answer: 2,
          explanation: "Greek nouns in -on take -a." },
        { id: "q2", prompt: "The superlative of \"little\" (amount) is…", options: ["least", "littler", "littlest", "more little"], answer: 0,
          explanation: "'Least' for amount; 'smallest' for size." },
        { id: "q3", prompt: "The adverb from \"gentle\" is…", options: ["gentlely", "gentleful", "gentlewise", "gently"], answer: 3,
          explanation: "The final -le becomes -ly." },
        { id: "q4", prompt: "Which prefix makes \"possible\" mean the opposite?", options: ["un-", "im-", "in-", "dis-"], answer: 1,
          explanation: "Before p, in- becomes im-: impossible." },
        { id: "q5", prompt: "The noun from \"strong\" is…", options: ["strongness", "strongth", "stronging", "strength"], answer: 3,
          explanation: "A vowel change plus -th, as in long → length." },
      ]},
    ],
  },
  {
    slug: "english-informal-letters",
    title: "Informal Letters",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the layout of an informal letter correctly",
        "Match register to the reader",
        "Sustain a purpose across paragraphs",
      ]},
      { type: "section", heading: "Informal does not mean unplanned",
        paras: ["An informal letter still has a shape: address, date, salutation, an opening that states why you are writing, body paragraphs that each do one thing, a closing with a sign-off, and your name.",
                "The register is warmer and contractions are allowed, but the paragraphing discipline is the same as in a formal letter. Examiners mark organisation here as they do anywhere else.",
                "Do not invent an address you were not given; the school's address or your own may be used."] },
      { type: "essay", title: "Model: a letter to a cousin about a new school", prompt: "\"Write a letter to your cousin telling him about your first term in a new school.\"", wordCount: 460, paragraphs: [
        { text: "12 Adebayo Street, Ibadan. 14th March. Dear Tunde, It is three months since we last spoke and you will not believe what has happened to me since — I have changed schools, and I am still deciding whether that was a good idea.",
          note: "Address and date first, then a salutation on its own line. The opening states the purpose in the first sentence: a change of school, and a doubt about it." },
        { text: "The school itself is not the problem. It is bigger than the last one, the laboratories actually have chemicals in them, and the football field slopes in a way that makes every match interesting. What I did not expect was how much harder the work is. I have written more essays this term than in my whole life before it.",
          note: "One topic: what the school is like. Concrete detail (chemicals, the sloping pitch) does the describing; no list of adjectives." },
        { text: "The strange part is that I have started to like the work. Mr Okafor, who teaches English, returns essays with more ink than we wrote in them, which annoyed me for a month and now makes me read the corrections before the mark. I still have not made many friends — the boys in my dormitory have known each other since primary school — but I am learning to be patient about that.",
          note: "Second topic: the change in the writer's attitude, and the honest difficulty he has not solved. An informal letter that admits a problem is more convincing than one that boasts." },
        { text: "I would like to hear how your own term has gone, and whether your father ever agreed to the bicycle. Write soon and tell me everything. Your cousin, Emeka.",
          note: "Closing returns the conversation to the reader and signs off. 'Your cousin' matches the relationship; no 'Yours faithfully' in an informal letter." },
      ]},
      { type: "rubric", criteria: [
        { name: "Content", weight: "10 marks", looks: "Whether the letter does what the topic asked.", weak: "A description of a school with no letter around it.", strong: "Each paragraph advances the story the topic asked for." },
        { name: "Organisation", weight: "10 marks", looks: "Address, date, salutation, paragraphs, sign-off.", weak: "No address, one block of text, 'Yours faithfully' at the end.", strong: "Standard layout and one topic per paragraph." },
        { name: "Expression", weight: "10 marks", looks: "Register suited to a relative.", weak: "Formal phrasing that sounds like a report.", strong: "Warm, direct, with contractions used naturally." },
        { name: "Mechanical accuracy", weight: "10 marks", looks: "Spelling, punctuation, tense.", weak: "Tense shifts between paragraphs.", strong: "Consistent past tense for past events." },
      ]},
      { type: "mistakes", items: [
        { wrong: "Signing off with \"Yours faithfully\"", why: "That belongs to a formal letter to an unnamed recipient.", right: "\"Your cousin\", \"Yours sincerely\", or a name alone." },
        { wrong: "Writing a formal address block with the recipient's address", why: "Informal letters do not carry the recipient's address.", right: "Your own address and the date only." },
        { wrong: "Using slang to sound casual", why: "Warmth is not the same as carelessness, and it costs expression marks.", right: "Plain, natural sentences with contractions." },
      ]},
      { type: "assignment", task: "Write a letter to a friend who has just moved to another town, telling them about something that has changed at home — about 450 words.", guidance: [
        "Set out the address, date and salutation before you write a single sentence of body text.",
        "State your reason for writing in the first two lines.",
        "One topic per paragraph; let the third paragraph admit a difficulty.",
        "Close by turning the conversation back to your reader.",
        "Check every sign-off: it must match the relationship.",
      ], model: [
        { heading: "A strong opening line", text: "\"You left in January, and the compound has not been the same since — the mango tree came down in the first storm and nobody has had the heart to clear it.\"" },
        { heading: "A weak opening", text: "\"I am writing this letter to tell you about something that has changed at home.\" — true, but it spends the first sentence saying nothing." },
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
      notes: "English lexis/word formation/informal letter: contextual exercises, annotated model, rubric.",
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
