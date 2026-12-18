# English pronunciation audio requirements (Oral English)

Status: requirements ready for a teacher recording session. **No API, subscription or paid TTS
service is used.** Audio comes from a teacher's own voice recorded on a phone, or remains the
existing formant-synthesised technical demonstrations (clearly labelled, not a pronunciation
model). Nothing is marked complete until a teacher records and signs off the item.

## 1 · What the six Oral English lessons need

All six lessons are text-based today (`scripts/seed-waec-english-orals.mjs`). Audio is enrichment,
not a launch requirement. Priority order:

| Priority | Lesson slug | Why audio helps | Items needed |
|---|---|---|---|
| P1 | `english-oral-vowels` | Learners must hear length and quality differences | 12 pure vowel models + 8 diphthong models + 8 minimal-pair sets |
| P1 | `english-oral-consonants` | /θ/ vs /t/, /ʃ/ vs /tʃ/, /ʒ/ are hard to self-check | 12 contrast pairs + 3 cluster items |
| P2 | `english-oral-stress` | Stress placement is auditory | 8 noun/verb + suffix stress items |
| P2 | `english-oral-intonation` | Falling/rising tunes and emphatic stress need a model | 6 intonation items + 4 emphatic-stress items |
| P3 | `english-oral-rhymes` | Hearing the rhyme is the skill | 4 rhyme-set items |
| P3 | `english-oral-phonetic-symbols` | Hear the symbol → sound mapping | 8 symbol-to-word items (reuse vowel/consonant files where possible) |

## 2 · Exact files to record

Naming is fixed; the player and manifest match on filename. Record each item **twice**, pause one
second, use the second take. Peak around −6 dB, no clipping. WAV 44.1 kHz mono is preferred; the
build script converts to Opus (primary) and MP3 (fallback) locally with ffmpeg — no upload service.

### Vowels (`english-oral-vowels`)

Already specified in `docs/ORAL-RECORDING-PACK.md` (six vowel files + nine pairs). Extend with:

| File | Script (say twice, beat between words) | Target |
|---|---|---|
| `vowel-ah-long.wav` | "car — car" | /ɑː/ |
| `vowel-or-long.wav` | "saw — saw" | /ɔː/ |
| `vowel-er-long.wav` | "bird — bird" | /ɜː/ |
| `vowel-schwa.wav` | "about — about" | /ə/ |
| `vowel-cot.wav` | "cot — cot" | /ɒ/ |
| `vowel-cup.wav` | "cup — cup" | /ʌ/ |
| `diphthong-day.wav` | "day — day" | /eɪ/ |
| `diphthong-my.wav` | "my — my" | /aɪ/ |
| `diphthong-boy.wav` | "boy — boy" | /ɔɪ/ |
| `diphthong-now.wav` | "now — now" | /aʊ/ |
| `diphthong-go.wav` | "go — go" | /əʊ/ |
| `diphthong-here.wav` | "here — here" | /ɪə/ |
| `diphthong-hair.wav` | "hair — hair" | /eə/ |
| `diphthong-tour.wav` | "tour — tour" | /ʊə/ |

### Consonants (`english-oral-consonants`)

| File | Script | Contrast |
|---|---|---|
| `cons-think-tin.wav` | "think — tin. think — tin." | /θ/ vs /t/ |
| `cons-this-day.wav` | "this — day. this — day." | /ð/ vs /d/ |
| `cons-ship-chip.wav` | "ship — chip. ship — chip." | /ʃ/ vs /tʃ/ |
| `cons-vision-measure.wav` | "vision — measure. vision — measure." | /ʒ/ |
| `cons-judge-church.wav` | "judge — church. judge — church." | /dʒ/ vs /tʃ/ |
| `cons-thin-der.wav` | "thin — then. thin — then." | /θ/ vs /ð/ |
| `cons-sing-sin.wav` | "sing — sin. sing — sin." | /ŋ/ vs /n/ |
| `cons-yes-jess.wav` | "yes — Jess. yes — Jess." | /j/ vs /dʒ/ |
| `cons-phone-fine.wav` | "phone — fine. phone — fine." | /f/ (ph) |
| `cons-knife-write.wav` | "knife — knife. write — write." | silent k, w |
| `cons-street.wav` | "street. street. spring. spring." | /str/, /spr/ clusters |
| `cons-asked.wav` | "asked. asked. texts. texts." | final clusters /skt/, /ksts/ |

### Stress (`english-oral-stress`)

| File | Script |
|---|---|
| `stress-photograph.wav` | "photograph. photography. photographic." |
| `stress-development.wav` | "development. development." |
| `stress-education.wav` | "education. education." |
| `stress-engineer.wav` | "engineer. engineer." |
| `stress-present.wav` | "PREsent. preSENT. PREsent. preSENT." |
| `stress-object.wav` | "OBject. obJECT. OBject. obJECT." |
| `stress-farmhouse.wav` | "FARMhouse. FARMhouse." |
| `stress-understand.wav` | "understand. understand." |

### Intonation (`english-oral-intonation`)

| File | Script |
|---|---|
| `intonation-statements.wav` | "The boy came yesterday." (falling) ×2 |
| `intonation-wh.wav` | "Where are you going?" (falling) ×2 |
| `intonation-yesno.wav` | "Are you coming?" (rising) ×2 |
| `intonation-request.wav` | "Please close the door." (gentle rise/fall) ×2 |
| `intonation-contrast.wav` | "I said the BOY, not the girl." ×2 |
| `intonation-emphatic-when.wav` | "The boy came YESTERDAY." / "Ada BOUGHT the book." ×2 |

### Rhymes and phonetic symbols (P3)

| File | Script |
|---|---|
| `rhyme-light-night.wav` | "light — night. through — blue." |
| `rhyme-cough-plough.wav` | "cough. plough. (not a rhyme)" |
| `rhyme-cat-hat.wav` | "cat — hat. see — tree." |
| `rhyme-remember-september.wav` | "remember. September." |
| `symbols-vowels.wav` | "ship. sheep. bed. bad. book. fool." |
| `symbols-consonants.wav` | "think. this. ship. vision. church. judge. sing. yes." |
| `symbols-transcription.wav` | "/skuːl/ school. /dʒʌdʒ/ judge. /naɪf/ knife." |

## 3 · Processing and publishing (zero API cost)

1. Put the raw WAV/phone files in one folder, filenames exactly as above.
2. Run the local pipeline described in `docs/ORAL-RECORDING-PACK.md`:
   `node scripts/build-oral-audio.mjs --from <folder>` (ffmpeg only; no network, no paid API).
3. Upload to the existing private bucket under `oral/`; served through `/media/oral/...`.
4. Add each item to `public/media/oral/manifest.json` with: `id`, `label`, `file`, `mp3`,
   `bytes`, `duration`, `speaker` (teacher name), `recordedOn`, `review` (reviewer name + date).
5. Until the manifest's `review` says a named teacher approved it, the audio stays a labelled
   development sample and the lesson stays `submitted`.
6. Keep the existing `preload="none"` player and never autoplay.

## 4 · Consent and rights

- The recording teacher signs a one-line consent for school use; no third-party audio, no
  licensed clips, no AI voice cloning.
- Do not name students in recordings; use only the scripted words above.
- Existing formant-synthesised files remain labelled "technical demonstration", not a human voice.

## 5 · What a reviewer confirms (academic sign-off)

Vowel qualities match the symbols named; each minimal pair is distinct; stress placement matches
the noun/verb and suffix patterns; intonation direction is audible; pronunciation is one the
school is happy for parents to hear. This is a teacher's judgement and stays with the
`approved` / `published` review gate in the staff studio.
