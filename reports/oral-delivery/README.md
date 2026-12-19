# Oral English delivery — Batch 1

- `teacher-recording-batch1.pdf` — printable pack for the named teacher (22 files, script, consent, sign-off).
- `recording-manifest.csv` — template; `recordedBy` / `reviewer` / `decision` stay blank / PENDING until a named teacher fills them.

Validate a delivery folder with `node scripts/check-oral-delivery.mjs <folder> --out manifest.json`. Conversion is local (`scripts/build-oral-audio.mjs --from <folder>`). No synthetic audio, no automatic publication.
