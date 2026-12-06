/**
 * WAEC English Language — batch 9: the last five written objectives.
 * Article · Report · Speech · Creative Writing · Paragraphing and Cohesion
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const RUBRIC = [
  { name: "Content", weight: "10", looks: "Whether every paragraph answers the set question.", weak: "Drifts into a related topic.", strong: "Each paragraph advances one idea the question asked for." },
  { name: "Organisation", weight: "10", looks: "The format's own features — headline, addresses, salutation, numbering.", weak: "A report without headings; a speech with no address to the audience.", strong: "Format observed, one topic per paragraph." },
  { name: "Expression", weight: "10", looks: "Register matched to purpose and audience.", weak: "Chatty in a report; stiff in a speech.", strong: "Words chosen for the reader in front of you." },
  { name: "Mechanical accuracy", weight: "10", looks: "Grammar, punctuation, spelling.", weak: "Comma splices and tense shifts.", strong: "Clean punctuation and consistent tense." },
];

const LESSONS = [
  {
    slug: "english-article-writing",
    title: "Article Writing",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Give an article a headline and a byline",
        "Open with a hook rather than a definition",
        "Sustain one argument across paragraphs",
      ]},
      { type: "section", heading: "An article is written for a reader who did not ask for it",
        paras: ["That single fact decides the form: the headline has to earn the first sentence, and the first sentence has to earn the second.",
                "A byline names the writer. A closing line may invite a response. Neither is optional decoration — they signal to the examiner that you know the genre.",
                "Write in the third person or a measured first person; either is acceptable, but keep one voice throughout."] },
      { type: "essay", title: "Model: is the phone the enemy of study?", prompt: "\"Write an article for your school magazine on whether mobile phones help or harm study.\"", wordCount: 450, paragraphs: [
        { text: "THE POCKET CLASSROOM — by Ada Nwosu. Every teacher in this school has said the same sentence at least once: put your phone away. It is worth asking whether that sentence is advice or reflex.",
          note: "Headline in capitals, then the byline, then a hook that turns a familiar instruction into a question. No dictionary definition of 'mobile phone'." },
        { text: "The case for the phone is not difficult to make. A student with data can reach a past question paper, a worked solution and a video explanation in the time it takes to walk to the library. For a candidate whose textbooks are three years old, that is not a distraction; it is the difference between practising and guessing.",
          note: "First claim, with the reader's likely objection built in (old textbooks). The paragraph does one job: the case for." },
        { text: "The case against is not about the phone but about the hand that holds it. A device that can answer a question can also interrupt one, and the interruption arrives exactly when the work is hardest — which is when attention is most valuable. The problem is not access to information; it is access to the exit.",
          note: "Concedes nothing and reframes the issue. The sharp sentence at the end is the article's argument in one line." },
        { text: "So the rule this school needs is not 'phones away'. It is 'phones down during the work, and open during the checking'. A instrument that can teach and distract in the same minute has to be managed, not banned. — Ada Nwosu, SSS 3.",
          note: "Ends on a proposal, not a summary. The sign-off repeats the byline, which is a magazine convention." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Writing an essay with no headline or byline", why: "The format is part of what is being examined.", right: "Headline, byline, body, closing line." },
        { wrong: "Opening with \"A mobile phone is a device used for communication\"", why: "It wastes the only sentence guaranteed to be read.", right: "Open with a claim, a question or a scene." },
        { wrong: "Sitting on the fence for five paragraphs", why: "An article that argues nothing is a description.", right: "Take a position and defend it." },
      ]},
      { type: "assignment", task: "Write an article for your school magazine on whether school uniform should be abolished — about 450 words.", guidance: [
        "Headline in capitals, byline underneath.",
        "Open with a claim, not a definition.",
        "Give the case for, the case against, then your position.",
        "End on a proposal the reader could act on.",
      ], model: [
        { heading: "A hook that works", text: "\"THE UNIFORM QUESTION — by Chidi Obi. Every Monday morning, four hundred students dress identically and are then told to express themselves.\"" },
        { heading: "A closing that works", text: "End with what you want done, not with what you have said." },
      ]},
    ],
  },
  {
    slug: "english-report-writing",
    title: "Report Writing",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the format of a formal report",
        "Report facts without editorialising",
        "Recommend action in a separate section",
      ]},
      { type: "section", heading: "A report answers three questions: what happened, what was found, what should be done",
        paras: ["Reports carry a title, the addressee, the writer's position, terms of reference (why the report was written), findings, and recommendations. Headings are expected, not optional.",
                "Keep facts and opinions apart. 'The tap had been broken for six weeks' is a finding. 'The school is careless' is an opinion — which belongs in recommendations, if anywhere."] },
      { type: "essay", title: "Model: report on the water shortage", prompt: "\"Write a report to the principal on the water shortage in your school hostel.\"", wordCount: 420, paragraphs: [
        { text: "REPORT ON THE WATER SHORTAGE IN THE BOYS' HOSTEL. To: The Principal. From: The Senior Prefect. Date: 14th March. Terms of reference: I was asked on 7th March to investigate the shortage of water in the boys' hostel and to report my findings.",
          note: "Title in capitals, addressee, writer, date and terms of reference — five elements before any body text. Each is a line, not a paragraph." },
        { text: "Findings. 1. The pump serving the hostel has been out of service since 1st March. 2. The tank holds 2,000 litres and is filled twice weekly; with 120 boarders this allows roughly thirty litres per student per day. 3. Water from the neighbouring hostel has been used since 3rd March with the permission of its housemaster.",
          note: "Numbered findings, each a fact with a date or a number. No adjectives of blame anywhere." },
        { text: "Recommendations. 1. The pump should be repaired before the end of the month. 2. A second tank should be installed to cover the period between deliveries. 3. Boarders should be told the delivery schedule so that the shortage does not become a rumour.",
          note: "Recommendations separately numbered. The writer never says who is at fault, only what should happen next." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Writing the report as a letter of complaint", why: "A report is structured by headings and findings, not by grievance.", right: "Title, addressee, findings, recommendations." },
        { wrong: "Mixing opinion into findings", why: "It weakens every fact around it.", right: "Keep blame out; put action in recommendations." },
        { wrong: "Omitting terms of reference", why: "The reader cannot judge the report without knowing its scope.", right: "State who asked for it and why." },
      ]},
      { type: "assignment", task: "Write a report to your principal on the state of the school library — about 450 words.", guidance: [
        "Use the five opening elements before any body text.",
        "Number your findings; give at least one date or figure.",
        "Keep blame out of findings entirely.",
        "Number recommendations separately.",
      ], model: [
        { heading: "A finding, plainly stated", text: "\"Of the 1,200 titles catalogued, 310 were missing from the shelves on inspection on 10th March.\"" },
        { heading: "A recommendation that follows", text: "\"A stock check should be conducted each term, with the results posted in the library.\"" },
      ]},
    ],
  },
  {
    slug: "english-speech-writing",
    title: "Speech Writing",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Address the audience and the occasion in the opening",
        "Write for the ear: short clauses, repetition, direct address",
        "Close with a call to action",
      ]},
      { type: "section", heading: "A speech is written to be heard once",
        paras: ["Nobody can re-read a sentence they have just heard. So the sentences are shorter, the points are signposted out loud ('first', 'second', 'and finally'), and the key line is repeated.",
                "Address the audience by name in the opening: 'The Principal, members of staff, fellow students.' That line is the format, not decoration.",
                "The close is a request, not a summary."] },
      { type: "essay", title: "Model: speech on reading", prompt: "\"Write a speech to be delivered at your school's literary day on the importance of reading.\"", wordCount: 430, paragraphs: [
        { text: "The Principal, members of staff, fellow students. I want to begin with a confession. Until last year I had not finished a book that was not set for me, and I did not think I was missing anything.",
          note: "Audience addressed in order of seniority, then a confession as the hook. A speaker who admits something buys the room's attention." },
        { text: "What changed was not advice. It was a book somebody left on a desk. I read the first page out of boredom and the second out of curiosity, and by the third I had stopped noticing the room. That is what reading does that a phone does not: it makes you absent from where you are, on purpose.",
          note: "One story, brief and specific. The contrast with the phone gives the audience something to recognise." },
        { text: "So here is what I am asking. Not that you read more. That you read one thing this week that nobody has asked you to read — and that you finish it. If it is dull, finish it anyway; you will have learned something about what you like.",
          note: "A request with a condition attached — specific, achievable, and addressed to the people in the room." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Opening with \"I am here to talk about reading\"", why: "It tells the audience what they already know.", right: "Address them, then give them a reason to stay." },
        { wrong: "Sentences longer than a breath", why: "The listener loses the end of the sentence and the point with it.", right: "Short clauses; one idea per sentence." },
        { wrong: "Ending with \"Thank you for listening\" as the only close", why: "It asks for nothing and the speech evaporates.", right: "Close with a specific request." },
      ]},
      { type: "assignment", task: "Write a speech to be delivered to your class on the day a new library opens — about 450 words.", guidance: [
        "Address the audience in the first line.",
        "One story is worth three general statements.",
        "Keep every sentence short enough to say in one breath.",
        "End with a request the audience can act on that week.",
      ], model: [
        { heading: "A close with a request", text: "\"So I am not asking you to come here every day. I am asking you to come once this week, and to take out one book you did not plan to read.\"" },
        { heading: "Signposting for the ear", text: "\"First, the shelves. Second, the silence. And third — the reason we bothered.\"" },
      ]},
    ],
  },
  {
    slug: "english-creative-writing",
    title: "Creative Writing",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Choose a point of view and hold it",
        "Build a scene from specific sensory detail",
        "Use dialogue to reveal character rather than information",
      ]},
      { type: "section", heading: "Creative writing is judged by whether the reader can see it",
        paras: ["Point of view is the first decision: first person puts the reader inside one head, third person lets you move between characters. Choose one and stay there.",
                "Detail should be chosen, not accumulated. One exact object beats five approximations.",
                "Dialogue carries character when what is said differs from what is meant."] },
      { type: "essay", title: "Model: the last market day", prompt: "\"Write a story about a market that is closing for the last time.\"", wordCount: 440, paragraphs: [
        { text: "The tarpaulin came down slowly, the way an old man sits. Mama Titi watched it from her stool and did not help, because she had sold from that spot for thirty-one years and the taking down was not hers to do.",
          note: "Third person, close on one character. Two comparisons in the first sentence and neither is decorative — both carry age and reluctance." },
        { text: "\"You will find somewhere,\" the boy from the next stall said. \"Plenty of markets.\" She looked at him for a moment. \"Plenty of markets,\" she agreed, and folded her cloth into a square smaller than her hand.",
          note: "Dialogue where the repetition is the answer. She agrees with his words and rejects his meaning; the folded cloth does the rest." },
        { text: "By six the ground was swept and the stalls were squares of lighter dust where things had stood. She walked out through the gate without turning round, and the guard, who had known her since she was a trader and he was a boy, did not say goodbye either.",
          note: "Ends on an image and a shared silence. Nobody states the loss; the swept ground and the unsaid goodbye carry it." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Switching from first to third person mid-story", why: "It breaks the reader's footing and costs mechanical accuracy.", right: "Choose on line one and stay." },
        { wrong: "Using dialogue to explain the plot", why: "Characters who announce facts sound like narrators.", right: "Let speech reveal attitude, and let action carry facts." },
        { wrong: "Ending with a moral", why: "It tells the reader what the story already showed.", right: "End on an image or a gesture." },
      ]},
      { type: "assignment", task: "Write a story that begins with the sound of a lock turning — about 450 words.", guidance: [
        "Decide the point of view before the first sentence.",
        "Open with the sound, not with the setting.",
        "Use at least one exchange of dialogue where the reply means more than it says.",
        "Cut the last paragraph if it explains what happened.",
      ], model: [
        { heading: "Opening on sound", text: "\"The lock turned twice, which meant it was not him, because he never remembered the second turn.\"" },
        { heading: "Dialogue that hides", text: "\"Are you alone?\" \"I am now.\" — the second answer is doing two jobs." },
      ]},
    ],
  },
  {
    slug: "english-paragraphing-and-cohesion",
    title: "Paragraphing, Cohesion and Length Control",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Write a paragraph with one controlling idea",
        "Link paragraphs so the argument moves rather than restarts",
        "Reach 450 words without padding",
      ]},
      { type: "section", heading: "A paragraph is a promise: one idea, kept",
        paras: ["The first sentence announces the idea; the rest explains it. If a second idea arrives, it needs a second paragraph.",
                "Cohesion is not a list of connectives. 'Furthermore' at the start of every paragraph is a symptom, not a solution — the link must be in the logic: a contrast, a consequence, a concession, a sequence.",
                "Length is reached by developing each point with a reason and an example, not by repeating it in different words."] },
      { type: "essay", title: "Model: weak versus strong paragraphs", prompt: "Demonstration paragraphs on the same topic.", wordCount: 220, paragraphs: [
        { text: "Weak: \"Sport is good for students. Furthermore, it is good for their health. Moreover, it helps them to be healthy. In addition, it is very important for students to play sport.\"",
          note: "Four sentences, one idea, no development, and connectives standing in for thought. This is what padding looks like." },
        { text: "Strong: \"Sport is good for students, but not for the reason usually given. The benefit is not fitness — most students walk more in a week than they run in a match. It is the experience of losing in public, and coming back the following week.\"",
          note: "One controlling idea (a benefit that is not fitness), a concession to the obvious answer, and a specific claim. The paragraph moves because the logic moves." },
        { text: "Linking properly: the next paragraph can begin \"That lesson only works if the losing is survivable\" — a consequence of the previous paragraph rather than a label in front of a new one.",
          note: "Demonstrates cohesion as logic. The link is a consequence, not the word 'furthermore'." },
      ]},
      { type: "rubric", criteria: RUBRIC },
      { type: "mistakes", items: [
        { wrong: "Starting every paragraph with a connective", why: "The words link, the ideas do not.", right: "Link by consequence, contrast or concession." },
        { wrong: "Repeating the same point in different words to fill 450", why: "Examiners mark development, not length.", right: "Add a reason and an example instead." },
        { wrong: "A paragraph of eight sentences covering three points", why: "Each point is underdeveloped and the reader loses the thread.", right: "Split it; one idea each." },
      ]},
      { type: "assignment", task: "Take a 450-word essay you have already written and rewrite it so that each paragraph announces one idea and the links between paragraphs are consequences rather than connectives.", guidance: [
        "Write the controlling idea of each paragraph in the margin before rewriting.",
        "Delete every 'furthermore', 'moreover' and 'in addition' and rebuild the link.",
        "Where a paragraph has two ideas, split it.",
        "If you are short of length, add a reason and an example — never a repetition.",
      ], model: [
        { heading: "Before", text: "\"Furthermore, sport is also good for discipline.\"" },
        { heading: "After", text: "\"Discipline is the second thing sport teaches, and it arrives by a route nobody expects: the training you do when you are not selected.\"" },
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
      notes: "English essay forms: annotated model, rubric, mistakes, writing assignment.",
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
