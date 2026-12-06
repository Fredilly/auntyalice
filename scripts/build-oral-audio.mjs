#!/usr/bin/env node
/**
 * Builds the Oral English audio assets.
 *
 * IMPORTANT — what this audio is, and is not. There is no speech synthesiser on this host and no
 * budget for one, so these files are **formant-synthesised vowel references**: two sine sources
 * tuned to the first and second formants of the vowel, plus a faint third. They demonstrate the
 * acoustic contrast between /iː/ and /ɪ/, /uː/ and /ʊ/, /e/ and /æ/ faithfully enough to hear the
 * difference, and they are NOT a model of human pronunciation — no consonant articulation, no
 * natural prosody, no speaker accent. A teacher's recording replaces them before any pupil hears
 * them, and the manifest says so.
 *
 *   node scripts/build-oral-audio.mjs      # writes public/media/oral/*.opus + manifest.json
 *
 * Output is static, committed, and served by the existing /media route. No runtime cost per playback.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const FFMPEG = process.env.FFMPEG || "/home/hermes/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg";
const OUT = "public/media/oral";

// F1/F2 pairs (Hz) for the contrasts WAEC tests first. Values are the standard vowel chart
// positions for these qualities; the synthesis is an approximation of the formant pattern.
const VOWELS = [
  { id: "i-long", label: "/iː/ as in 'sheep'", f1: 280, f2: 2250, example: "sheep" },
  { id: "i-short", label: "/ɪ/ as in 'ship'", f1: 400, f2: 1920, example: "ship" },
  { id: "u-long", label: "/uː/ as in 'fool'", f1: 310, f2: 870, example: "fool" },
  { id: "u-short", label: "/ʊ/ as in 'full'", f1: 450, f2: 1025, example: "full" },
  { id: "e-short", label: "/e/ as in 'bed'", f1: 550, f2: 1770, example: "bed" },
  { id: "a-short", label: "/æ/ as in 'bad'", f1: 690, f2: 1660, example: "bad" },
];

const PAIRS = [
  { id: "vow-1", a: "i-long", b: "i-short", contrast: "/iː/ versus /ɪ/", words: ["sheep", "ship"] },
  { id: "vow-2", a: "u-long", b: "u-short", contrast: "/uː/ versus /ʊ/", words: ["fool", "full"] },
  { id: "vow-3", a: "e-short", b: "a-short", contrast: "/e/ versus /æ/", words: ["bed", "bad"] },
];

mkdirSync(OUT, { recursive: true });

function synthVowel(file, { f1, f2 }, seconds = 1.6) {
  // Two formant sources plus a third, each a sine at the formant frequency; amplitudes taper.
  const filter = [
    `sine=frequency=${f1}:duration=${seconds}[a]`,
    `sine=frequency=${f2}:duration=${seconds}[b]`,
    `sine=frequency=${Math.round(f1 * 2.4)}:duration=${seconds}[c]`,
    "[a]volume=0.55[a1]", "[b]volume=0.35[b1]", "[c]volume=0.10[c1]",
    "[a1][b1][c1]amix=inputs=3:normalize=0," +
      "afade=t=in:st=0:d=0.12,afade=t=out:st=" + (seconds - 0.25) + ":d=0.25," +
      "volume=0.8",
  ].join(";");
  execFileSync(FFMPEG, ["-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-filter_complex", filter,
    "-t", String(seconds), "-c:a", "libopus", "-b:a", "24k", file], { stdio: "ignore" });
  return statSync(file).size;
}

const manifest = {
  generatedAt: new Date().toISOString(),
  kind: "technical-demonstration (formant synthesis)",
  source: "Generated on this host with ffmpeg from standard vowel formant frequencies (F1/F2).",
  accent: "None — these are not recordings of a speaker.",
  rights: "Generated locally; no third-party audio is used, so no licence is required.",
  review: "NOT academically reviewed. Not suitable for pupils as a pronunciation model until a teacher records the same contrasts.",
  replaceWith: "A teacher recording of the same six vowels and three pairs, same filenames, same ids.",
  vowels: [],
  pairs: [],
};

for (const v of VOWELS) {
  const file = join(OUT, `vowel-${v.id}.opus`);
  const bytes = synthVowel(file, v);
  const mp3 = file.replace(/\.opus$/, ".mp3");
  execFileSync(FFMPEG, ["-y", "-i", file, "-c:a", "libmp3lame", "-b:a", "64k", mp3], { stdio: "ignore" });
  manifest.vowels.push({ ...v, file: `/media/oral/vowel-${v.id}.opus`, mp3: `/media/oral/vowel-${v.id}.mp3`, bytes, mp3Bytes: statSync(mp3).size });
  console.log(`vowel ${v.id} ${bytes} B`);
}

for (const p of PAIRS) {
  const a = VOWELS.find((v) => v.id === p.a);
  const b = VOWELS.find((v) => v.id === p.b);
  const file = join(OUT, `pair-${p.id}.opus`);
  execFileSync(FFMPEG, ["-y",
    "-i", join(OUT, `vowel-${a.id}.opus`), "-i", join(OUT, `vowel-${b.id}.opus`),
    "-filter_complex", "[0:a][1:a]concat=n=2:v=0:a=1[out]", "-map", "[out]",
    "-c:a", "libopus", "-b:a", "24k", file], { stdio: "ignore" });
  const bytes = statSync(file).size;
  const mp3 = file.replace(/\.opus$/, ".mp3");
  execFileSync(FFMPEG, ["-y", "-i", file, "-c:a", "libmp3lame", "-b:a", "64k", mp3], { stdio: "ignore" });
  manifest.pairs.push({ id: p.id, contrast: p.contrast, words: p.words, file: `/media/oral/pair-${p.id}.opus`, mp3: `/media/oral/pair-${p.id}.mp3`, bytes, mp3Bytes: statSync(mp3).size, sounds: [a.id, b.id] });
  console.log(`pair ${p.id} ${bytes} B`);
}

writeFileSync(join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
// The bucket mirror is gitignored, so the manifest CI reads is committed alongside the script.
mkdirSync("scripts/audio", { recursive: true });
writeFileSync("scripts/audio/manifest.json", JSON.stringify(manifest, null, 2));
console.log("manifest written");
