# Oral English — teacher recording delivery workflow (Batch 1)

Goal: turn a named teacher’s own recordings into reviewed lesson audio with **no synthetic speech,
no paid API and no automatic publication**.

## What is ready (technical prerequisites complete)

- `docs/ORAL-RECORDING-PACK.md` — the original 22-file plan; `docs/ORAL-AUDIO-REQUIREMENTS.md` —
  full requirements for all six Oral lessons (later batches).
- **`reports/oral-delivery/teacher-recording-batch1.pdf`** — print-and-record pack: 22 files,
  exact names, targets, scripts, consent line and reviewer sign-off block.
- **`reports/oral-delivery/recording-manifest.csv`** — manifest template; `recordedBy`,
  `recordedOn`, `consentToUseVoice`, `reviewer`, `reviewedOn` are blank and `decision` is
  `PENDING` until a named teacher fills them.
- **`node scripts/check-oral-delivery.mjs <folder> [--out manifest.json]`** — validates the
  delivery folder against the 22 filenames (flags missing/empty files, lists extras) and writes a
  manifest skeleton. It writes nothing to `public/`, the database or Git history.
- `scripts/build-oral-audio.mjs --from <folder>` — existing local converter (ffmpeg → Opus
  primary, MP3 fallback); output stays private until review.

## Teacher steps

1. Print `teacher-recording-batch1.pdf`. Record on a phone in a quiet room; say each item twice
   with a one-second beat, then stop. One long take is fine — pause 2 s between items.
2. Save files with the exact names from the pack into a folder `oral-batch-1-<date>/`. Accepted
   formats at delivery: WAV, M4A, MP3 (WAV 44.1 kHz mono preferred).
3. Complete the “Who is recording” block (name, date, voice consent) and give the folder to the
   pilot lead.
4. Pilot lead runs the check script: all 22 files must be present and non-empty.
5. Conversion to Opus/MP3 is local. No cloud speech service is used.
6. A **named teacher reviewer** listens to every file and signs the reviewer block / records the
   decision in the staff review flow. Only then can the manifest’s decision become `APPROVED`, and
   the lesson is re-submitted for publication through the normal review gate.

## Guardrails

- **No synthetic audio.** Do not generate TTS or formant-synthesised files for these items. Any
  existing technical audio demonstrations stay clearly labelled and are not a pronunciation model;
  they must not be shipped as the teacher’s voice.
- **No automatic publication.** A successful check script or an uploaded folder never changes a
  lesson’s state. Publication requires the same independent approval as any other revision.
- **No pupil/personal data in Git.** Only the teacher’s name appears in the manifest sign-off,
  never students’ names, phone numbers or emails.

## Remaining layer (later batches)

`docs/ORAL-AUDIO-REQUIREMENTS.md` lists additional vowel/diphthong, consonant, stress,
intonation, rhyme and symbol items. They follow the same folder → check → local build → named
review route; extend `scripts/oral-delivery-files.mjs` when that batch is scheduled.
