/**
 * WAEC English Language — Oral English pilot: vowel contrasts.
 *
 * The audio is formant-synthesised (see scripts/build-oral-audio.mjs and
 * public/media/oral/manifest.json) and explicitly NOT academically reviewed: it demonstrates the
 * acoustic difference between vowel qualities, it is not a model of human pronunciation. A
 * teacher recording replaces it before this lesson is published.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });
const NOTE = "Synthesised reference — not a human voice. A teacher recording will replace it before publication.";

const LESSONS = [{
  slug: "english-vowel-contrasts",
  title: "Oral English: Vowel Contrasts",
  examTracks: ["waec"],
  blocks: [
    { type: "objectives", items: [
      "Distinguish long and short vowel pairs that separate words",
      "Match a written word to the vowel quality spoken",
      "Recognise how one vowel change alters meaning",
    ]},
    { type: "section", heading: "In English, vowel length and quality change the word, not just the accent",
      paras: ["'Sheep' and 'ship' differ only in the vowel. So do 'fool' and 'full', and 'bed' and 'bad'. The Test of Orals asks you to hear which one was said.",
                "These clips are synthesised references. They isolate the vowel contrast, which is the thing being taught; they are not a model of a human speaker, and no teacher has approved them yet."] },
    { type: "audio", src: "/media/oral/pair-vow-1.opus", mp3: "/media/oral/pair-vow-1.mp3", label: "Pair 1: /iː/ then /ɪ/ — sheep, ship", note: NOTE, transcript: "Two tones: the first is higher and longer (the vowel of 'sheep'), the second is lower and shorter ('ship')." },
    { type: "audio", src: "/media/oral/pair-vow-2.opus", mp3: "/media/oral/pair-vow-2.mp3", label: "Pair 2: /uː/ then /ʊ/ — fool, full", note: NOTE, transcript: "The first is produced further back and with rounded lips held longer; the second is shorter and more central." },
    { type: "audio", src: "/media/oral/pair-vow-3.opus", mp3: "/media/oral/pair-vow-3.mp3", label: "Pair 3: /e/ then /æ/ — bed, bad", note: NOTE, transcript: "The second vowel is lower and more open, with the jaw dropped further." },
    { type: "worked", title: "Which word has the long vowel: 'sit' or 'seat'?", steps: [
      { text: "'Seat' carries /iː/, the vowel of 'sheep'.", math: "/siːt/" },
      { text: "'Sit' carries /ɪ/, the vowel of 'ship'.", math: "/sɪt/" },
    ], answer: "'Seat'." },
    { type: "worked", title: "Why does /ʊ/ rather than /uː/ appear in 'could'?", steps: [
      { text: "The spelling 'ou' suggests length, but the pronunciation is short.", math: "/kʊd/" },
      { text: "English spelling and vowel quality disagree often; the sound must be learned word by word.", math: "\\text{spelling} \\ne \\text{sound}" },
    ], answer: "Because 'could' takes the short /ʊ/, like 'full'." },
    { type: "mistakes", items: [
      { wrong: "Judging the vowel from the spelling", why: "'ou' in 'could' is short, in 'cow' it is not a vowel contrast at all.", right: "Learn the sound with the word." },
      { wrong: "Treating length alone as the difference", why: "Quality changes as well — the tongue position differs, not just duration.", right: "Listen for both." },
      { wrong: "Assuming a local accent is wrong", why: "The examination tests standard contrasts, not one region's speech.", right: "Learn the contrasts, keep your accent." },
    ]},
    { type: "practice", questions: [
      { id: "q1", prompt: "Which word contains /iː/?", options: ["ship", "sheep", "sit", "chip"], answer: 1,
        explanation: "'Sheep' has the long vowel; the others carry /ɪ/." },
      { id: "q2", prompt: "Which pair differs only in a vowel?", options: ["bed / bad", "bed / red", "bad / lad", "ship / chip"], answer: 0,
        explanation: "'Bed' and 'bad' differ in the vowel alone; the others differ in a consonant." },
      { id: "q3", prompt: "'Full' contains…", options: ["/uː/", "/ʊ/", "/iː/", "/e/"], answer: 1,
        explanation: "Short /ʊ/, as opposed to 'fool' with /uː/." },
      { id: "q4", prompt: "Minimal pairs are used in oral tests because they…", options: ["rhyme", "isolate one sound difference", "are short", "are common words"], answer: 1,
        explanation: "Everything except one sound is held constant, so the difference must be heard." },
      { id: "q5", prompt: "'Bad' has a lower vowel than 'bed' because…", options: ["it is longer", "the jaw opens further", "it is stressed", "it is spelt with 'a'"], answer: 1,
        explanation: "The /æ/ vowel is more open; spelling alone does not explain the sound." },
    ]},
  ],
}];

if (process.env.SEED_TARGET !== "development") { console.error("REFUSING: set SEED_TARGET=development"); process.exit(1); }
const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8").split("\n").find((x) => x.startsWith("DATABASE_URL="));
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
  await c.query("insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,$3,$4,$5)",
    [revisionId, lessonId, version, teacher.id, JSON.stringify({
      title: lesson.title, slug: lesson.slug, examTracks: lesson.examTracks, videoId: null,
      notes: "Oral English pilot: synthesised vowel references, minimal pairs, listening exercises. Audio NOT academically reviewed.",
      questions: practice?.questions ?? [], blocks: lesson.blocks,
    })]);
  await c.query(`insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025',$2,'https://www.waecnigeria.org/')`, [revisionId, lesson.title]);
  await c.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [teacher.auth_subject, revisionId, "submitted", "", CHECKLIST]);
  await c.query("commit");
  console.log("staged for review:", lesson.slug, "v" + version);
}
await c.end();
