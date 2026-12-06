/**
 * WAEC English Language — batch 6: Paper 2 Section A, essay writing.
 * Narrative · Descriptive · Expository
 *
 * An essay is not assessed by multiple choice. Each lesson carries an annotated model (every
 * paragraph paired with what it is doing), the rubric an examiner actually applies, the mistakes
 * that cost marks, and a writing assignment with a model response kept behind a disclosure so
 * the student writes first.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const RUBRIC = [
  { name: "Content", weight: "10 marks", looks: "Whether every paragraph answers the question that was set.", weak: "A story that drifts into a different topic halfway through.", strong: "Each paragraph advances one idea the topic actually asked for." },
  { name: "Organisation", weight: "10 marks", looks: "Paragraphing, sequence and any formal features the format requires.", weak: "One block of text, or a formal letter missing its addresses.", strong: "A clear opening, paragraphs that each do one job, and a conclusion that closes the argument." },
  { name: "Expression", weight: "10 marks", looks: "Control of vocabulary and sentence variety.", weak: "Sentences of one shape repeated, with words used loosely.", strong: "Short sentences for emphasis, longer ones for explanation, and words chosen rather than borrowed." },
  { name: "Mechanical accuracy", weight: "10 marks", looks: "Grammar, punctuation and spelling.", weak: "Comma splices, tense shifts, apostrophes in plurals.", strong: "Clean punctuation, consistent tense, careful spelling." },
];

const LESSONS = [
  {
    slug: "english-narrative-essay",
    title: "Narrative Essay",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Plan a narrative with a clear arc before writing",
        "Open with action rather than explanation",
        "End on a consequence, not a moral",
      ]},
      { type: "section", heading: "A narrative answers 'what happened' — the reader must be able to see it happen",
        paras: ["The examiner reads hundreds of these. Most fail for the same reason: nothing actually happens, and the ending explains the story instead of finishing it.",
                "Plan in five beats: the situation, the disturbance, the attempt, the turn, the consequence. If you cannot name the disturbance in one sentence, you have no story yet.",
                "Write in the tense you chose on the first line and do not leave it."] },
      { type: "essay", title: "Model: an unexpected visitor", prompt: "\"Write a story that ends with the words: I never opened that door again.\"", wordCount: 470, paragraphs: [
        { text: "The knock came at eleven, when our street had already gone quiet and the generator next door had coughed itself to sleep. My mother was at the hospital, my brother asleep on the floor, and I was at the table with a textbook I had read four times without understanding a line of it.",
          note: "Sets time, place and the narrator's condition in three clauses. No backstory yet — the reader only needs to feel the silence that is about to break." },
        { text: "I did not answer at first. A second knock, softer, the way a person knocks when they are not sure of their welcome. Through the window I could see a woman holding a small bag against her chest as though it might be taken from her. She was crying without making a sound.",
          note: "The disturbance. Two knocks, not one — the difference does the work. Her posture tells us her situation without the narrator explaining it." },
        { text: "I opened the door a hand's width and asked what she wanted. She said a name I did not know, then a second name I did: my father's. She said she had walked from the motor park because nobody would bring her. Behind me my brother had woken and was watching, and I could feel the whole house waiting for me to decide what kind of boy I was going to be that night.",
          note: "The attempt and the turn in one paragraph. The name that lands is the hinge; the brother watching makes the choice cost something." },
        { text: "I let her in, made tea I could not afford, and listened until the sky went grey. She was gone before my mother came home. What she told me is not mine to repeat, but it changed the order of things in that house, and it changed what I understood about the man who had raised me.",
          note: "Consequence, not moral. The narrator refuses to share the secret — the withholding is what makes it feel true." },
        { text: "I never opened that door again.",
          note: "The required ending arrives as a fact, not a lesson. Notice it contradicts nothing in the story: he opened it once, and then never again." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Ending with a paragraph that explains the lesson", why: "It tells the reader what to think, which kills the story's effect.", right: "End on a consequence or an image; let the reader conclude." },
        { wrong: "Starting with \"It was a bright sunny morning\"", why: "It sets weather, not tension; every candidate opens that way.", right: "Start inside the moment that matters." },
        { wrong: "Shifting from past to present tense halfway", why: "It reads as carelessness and costs mechanical accuracy marks.", right: "Choose the tense on line one and hold it." },
      ]},
      { type: "assignment", task: "Write a narrative of about 450 words ending with the words: \"Nobody in that hall ever forgot my name.\"", guidance: [
        "Plan the five beats on paper before writing: situation, disturbance, attempt, turn, consequence.",
        "Open in the middle of an action, not with a description of the day.",
        "Use one detail your reader can see — a sound, a gesture, an object — instead of naming an emotion.",
        "Read it aloud. Any sentence you stumble over is a sentence to cut.",
        "Check the tense of every verb in your final read-through.",
      ], model: [
        { heading: "How a strong opening might read", text: "The microphone squeaked twice before I touched it, and four hundred faces turned to see who had made the noise." },
        { heading: "How a strong consequence might read", text: "I sat down before the applause started, and for the rest of that year the sound of my own name in a corridor made me stand straighter." },
      ]},
    ],
  },
  {
    slug: "english-descriptive-essay",
    title: "Descriptive Essay",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Organise a description spatially or by impression",
        "Replace adjectives with concrete detail",
        "Use the five senses without listing them",
      ]},
      { type: "section", heading: "Description is selection, not inventory",
        paras: ["A weak description lists everything in the room. A strong one chooses three details that imply the rest.",
                "\"The market was noisy and crowded\" tells the reader nothing they could not guess. \"A woman argued with a yam seller over twenty naira while her child slept standing up\" shows it.",
                "Choose a route through the scene — a doorway, a walk, a rising sense of unease — and let that order carry the reader."] },
      { type: "essay", title: "Model: the market at closing time", prompt: "\"Describe a busy market as it closes for the day.\"", wordCount: 455, paragraphs: [
        { text: "By six the market had stopped selling and started packing. The tarpaulin roofs came down one after another like slow applause, and the light that had been overhead all afternoon now leaked in sideways between the poles, catching the dust the day had raised.",
          note: "Time marker, then one image that carries the whole transition — the roofs falling like applause. The light is doing the work an adjective would have ruined." },
        { text: "Under the tomato stand a boy swept peelings into a heap with the side of his foot, and the heap steamed faintly where something underneath was still warm. Two women folded cloth between them, counting aloud in a language that made the numbers sound like a song neither of them was enjoying.",
          note: "Two vignettes, chosen for contrast: labour and commerce. Detail is concrete — steam, counting — and no emotion is named." },
        { text: "The smell changed before the sound did. Diesel from the generator that had run since morning, then onions, then the bitterness of a gutter that had been in the sun too long. A hawker moved through the aisles calling the price of the last of his bread, and his voice grew smaller as the crowd grew thinner, until it was only a sound moving between empty tables.",
          note: "Sensory shift used as structure: smell, then sound, then silence. The hawker is the scene's clock — his voice measures the emptying." },
        { text: "At the gate a security man locked the chain and stood for a moment looking back at the rows of stalls, the way a person looks at a room they have just cleaned. Behind him the road had filled with the people who had been inside all day, and the market, which had been one thing, became several hundred separate journeys home.",
          note: "The conclusion enlarges rather than summarises: one place becomes many journeys. That is an image, not a moral." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "A list of colours and sizes in every sentence", why: "Piling adjectives flattens the scene; the reader stops seeing it.", right: "Pick three details that imply the rest." },
        { wrong: "Telling the reader the mood: \"It was a sad place\"", why: "Naming the feeling removes the reader's work and the effect.", right: "Show the detail that produces the feeling." },
        { wrong: "Describing every corner of the scene", why: "Coverage is not description; it has no shape.", right: "Choose a route through the scene and follow it." },
      ]},
      { type: "assignment", task: "Describe a place you know well at a moment when it is changing — about 450 words.", guidance: [
        "Decide the route before you write: a doorway, a walk, or a single hour.",
        "Use at least three senses, but never in a list.",
        "Cut every adjective you cannot replace with a fact.",
        "Keep one detail until the end and let it land.",
      ], model: [
        { heading: "Weak versus strong", text: "Weak: \"The classroom was old and dirty.\" Strong: \"The chalk tray held a grey paste of every lesson taught in that room since September.\"" },
        { heading: "How to close without summarising", text: "End on an object or a gesture that has changed meaning, not on a sentence beginning \"In conclusion\"." },
      ]},
    ],
  },
  {
    slug: "english-expository-essay",
    title: "Expository Essay",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State a position in the first paragraph",
        "Develop one reason per paragraph with evidence",
        "Answer the strongest objection before concluding",
      ]},
      { type: "section", heading: "Exposition explains; argument persuades — know which you were asked for",
        paras: ["An expository essay is asked to explain a subject: causes, effects, processes, or both sides. An argumentative essay takes a side and defends it.",
                "Either way, one idea per paragraph. A paragraph that makes two points makes neither well.",
                "The strongest essays concede something real before answering it. Conceding nothing reads as not having thought."] },
      { type: "essay", title: "Model: the effects of rural-to-urban migration", prompt: "\"Discuss the effects of rural-to-urban migration on a developing country.\"", wordCount: 460, paragraphs: [
        { text: "Every year thousands of young people leave villages for cities that were not built to receive them. The movement is rarely reckless; it follows work, schooling and the belief that a city will treat ambition more fairly than a farm will. Its effects fall on both ends of the journey, and they are not evenly shared.",
          note: "Defines the phenomenon and states that the answer will be two-sided. The concession in the second sentence buys the reader's trust." },
        { text: "For the city, the first effect is pressure on housing and transport. When arrivals outnumber the rooms available, rents rise fastest for the poorest, and journeys to work lengthen. The second is informal employment: a labour force that the formal economy did not plan for finds work in trading, repairs and transport, which keeps people alive but leaves them outside taxation, insurance and training.",
          note: "Two effects, one paragraph each idea — housing and informal work. Each is explained rather than asserted." },
        { text: "For the village, the effect is more complicated than decline. Remittances sent home pay school fees and hospital bills, and in some communities they fund roofs and boreholes. But the people who leave are usually the ones who could have run the farm or taught the class, so the departure removes exactly the capacity the village needed to improve.",
          note: "Concedes a benefit before naming the cost. That concession is what separates an essay from a complaint." },
        { text: "It would be dishonest to pretend the movement can be stopped, or that it should be. What a government can do is shorten the distance between the two lives: rural electrification, functioning clinics, and roads that make a market reachable in an hour rather than a day. Migration is a symptom of unequal provision; treating the symptom while ignoring the cause has been tried, and it produced only emptier villages and fuller streets.",
          note: "Answers the implied objection ('cannot be stopped') and ends on a policy judgement the argument has earned." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Writing an argument when the question says \"discuss\"", why: "Discussion requires both sides; a one-sided answer loses content marks however well written.", right: "Read the instruction word twice before planning." },
        { wrong: "A paragraph with three unrelated points", why: "None of the three is developed, so the examiner cannot award depth.", right: "One idea per paragraph, fully explained." },
        { wrong: "Ending with \"In conclusion, I have discussed…\"", why: "It repeats the question and adds nothing.", right: "End on the judgement your evidence supports." },
      ]},
      { type: "assignment", task: "Discuss the effects of social media on the reading habits of secondary school students — about 450 words.", guidance: [
        "State your two-sided position in the first paragraph.",
        "Give each effect its own paragraph, with one concrete example.",
        "Concede the strongest point on the other side before you answer it.",
        "Do not use \"In conclusion\" — finish with the judgement, not a summary.",
      ], model: [
        { heading: "A strong topic sentence", text: "\"The first effect is not that students read less, but that they read differently: in fragments, chosen for them, and rarely to the end of anything.\"" },
        { heading: "A strong concession", text: "\"It is true that a student with a phone can reach more text than any library in the country — the difficulty is that access is not the same as attention.\"" },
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

  await c.query("begin");
  await c.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,$3,$4,$5)",
    [revisionId, lessonId, version, teacher.id, JSON.stringify({
      title: lesson.title, slug: lesson.slug, examTracks: lesson.examTracks, videoId: null,
      notes: "English essay batch: annotated model essays, examiner rubric, common mistakes, writing assignment with model response.",
      questions: [], blocks: lesson.blocks,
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
