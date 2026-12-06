# Oral English recording pack

One session, one teacher, one microphone. Everything below is scripted so the recording can be
done in a single sitting and dropped into the site without touching code.

**Status of everything currently on the site:** the nine audio files serving today are
*formant-synthesised technical demonstrations*. They prove the player, the file sizes and the
access control. They are **not** a pronunciation model and no objective is marked complete
because of them.

---

## Before you start

- **Room:** a small room with soft furnishings. Curtains, books, a bed. A hard room gives an echo
  that cannot be removed afterwards.
- **Microphone:** phone microphone is acceptable if held 20 cm from the mouth, slightly off-axis
  so plosives do not pop. A headset is better.
- **Levels:** loudest word should peak around −6 dB, never touching 0. If your recorder shows a
  meter, stay in the yellow.
- **Format:** record WAV 44.1 kHz mono if the app allows; otherwise the highest-quality voice-memo
  setting. Do not record MP3 at the recorder — that is done later.
- **Quiet:** count "one, two" silently before each take. Silence at the start and end is trimmed
  automatically.
- **Accent:** your own. The syllabus tests contrasts, not one region's pronunciation. Say each
  word the way you would say it in class.
- **Pace:** each item twice, with a beat between. The second take is the one used.

---

## Files to produce (22 total)

Name them exactly. Uppercase is not required; hyphens matter.

### A. Six vowels, isolated (6 files)

| File | Target | Say this | Notes |
|---|---|---|---|
| `vowel-i-long.wav` | /iː/ | **sheep** | long, spread lips, tongue high and front |
| `vowel-i-short.wav` | /ɪ/ | **ship** | shorter, more central, lips relaxed |
| `vowel-u-long.wav` | /uː/ | **fool** | long, lips rounded and forward |
| `vowel-u-short.wav` | /ʊ/ | **full** | shorter, less rounding |
| `vowel-e-short.wav` | /e/ | **bed** | front, mid-open |
| `vowel-a-short.wav` | /æ/ | **bad** | jaw lowered further than /e/ |

Say each word **twice**, then stop. One second of silence between the two.

### B. Nine minimal pairs (9 files)

Say the two words in the order given, with a clear beat between them, twice.

| File | Words | Contrast |
|---|---|---|
| `pair-sheep-ship.wav` | sheep — ship | /iː/ vs /ɪ/ |
| `pair-seat-sit.wav` | seat — sit | /iː/ vs /ɪ/ |
| `pair-leave-live.wav` | leave — live | /iː/ vs /ɪ/ |
| `pair-fool-full.wav` | fool — full | /uː/ vs /ʊ/ |
| `pair-pool-pull.wav` | pool — pull | /uː/ vs /ʊ/ |
| `pair-bed-bad.wav` | bed — bad | /e/ vs /æ/ |
| `pair-pen-pan.wav` | pen — pan | /e/ vs /æ/ |
| `pair-ship-chip.wav` | ship — chip | /ʃ/ vs /tʃ/ |
| `pair-thin-tin.wav` | thin — tin | /θ/ vs /t/ |

The last two are consonant contrasts: the syllabus tests them in the same paper, and the same
recording session should cover them.

### C. Word stress (4 files)

Say the word alone, then the word inside the short frame sentence. Stress the capitalised syllable.

| File | Word | Frame sentence |
|---|---|---|
| `stress-record-noun.wav` | **RE**cord | "Play the REcord." |
| `stress-record-verb.wav` | re**CORD** | "Please reCORD it." |
| `stress-increase-noun.wav` | **IN**crease | "An INcrease in fees." |
| `stress-increase-verb.wav` | in**CREASE** | "Prices inCREASE." |

### D. Emphatic stress and intonation (3 files)

Read the sentence four times, stressing a different word each time. Say the stress target first,
then the sentence.

| File | Instruction |
|---|---|
| `stress-emphatic-1.wav` | "**I** did not take the book" (not someone else) |
| `stress-emphatic-2.wav` | "I did not take **the book**" (it was something else) |
| `intonation-questions.wav` | "Are you coming?" (rising) then "You are coming." (falling) |

---

## Recording script, in order

Read this aloud as written. Pause two seconds between items — the pause marks the cut points.

**Block 1 — vowels**
1. "sheep. sheep." 2. "ship. ship." 3. "fool. fool." 4. "full. full."
5. "bed. bed." 6. "bad. bad."

**Block 2 — pairs**
7. "sheep — ship. sheep — ship." 8. "seat — sit. seat — sit." 9. "leave — live. leave — live."
10. "fool — full. fool — full." 11. "pool — pull. pool — pull." 12. "bed — bad. bed — bad."
13. "pen — pan. pen — pan." 14. "ship — chip. ship — chip." 15. "thin — tin. thin — tin."

**Block 3 — stress**
16. "REcord. Play the REcord." 17. "reCORD. Please reCORD it."
18. "INcrease. An INcrease in fees." 19. "inCREASE. Prices inCREASE."

**Block 4 — emphatic and intonation**
20. "I did not take the book." 21. "I did not take the book." 22. "Are you coming? You are coming."

---

## After recording

1. Send the raw files (any format, one file per item or one long take) to the project owner.
2. They are converted to **Opus** (primary, ~24 kbps) and **MP3** (fallback, 64 kbps) by
   `node scripts/build-oral-audio.mjs --from <folder>`. No code change is needed: filenames are
   fixed by this document.
3. Upload goes to the private bucket under `oral/`, still served only through `/media/oral/…`.
4. The manifest's review line changes from *technical demonstration* to the reviewer's name and
   date. Until that line changes, the lesson stays SUBMITTED and no objective is marked complete.

## What a reviewer is being asked to confirm

- The six vowels are the qualities the syllabus names, and each pair is genuinely distinct.
- Stress placement in the four stress items matches the noun/verb patterns.
- Nothing in the recordings would embarrass the school if a parent heard it.

That is academic judgement, and it is not something a test can supply.
