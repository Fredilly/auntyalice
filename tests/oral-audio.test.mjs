import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, readdirSync } from "node:fs";

const manifest = JSON.parse(readFileSync("public/media/oral/manifest.json", "utf8"));

test("the audio manifest states its source, accent, rights and review status", () => {
  for (const key of ["kind", "source", "accent", "rights", "review"]) {
    assert.ok(manifest[key] && manifest[key].length > 5, `manifest is missing ${key}`);
  }
  assert.match(manifest.review, /NOT academically reviewed/i, "review status must be explicit");
  assert.match(manifest.replaceWith, /teacher recording/i, "the replacement path must be named");
});

test("every asset exists, is small, and is referenced by the manifest", () => {
  const files = readdirSync("public/media/oral").filter((f) => f.endsWith(".opus"));
  assert.ok(files.length >= 6, `only ${files.length} audio files`);
  for (const v of manifest.vowels) {
    const f = "public" + v.file;
    assert.ok(statSync(f).size > 1000, `${v.file} is empty`);
    assert.ok(statSync(f).size < 60_000, `${v.file} is too large for 3G: ${statSync(f).size} B`);
  }
});

test("the player never downloads audio before the learner asks", () => {
  const src = readFileSync("app/components/lesson-experience.tsx", "utf8");
  assert.match(src, /<audio controls preload="none"/, "audio must be preload=none so a lesson does not fetch clips nobody plays");
  assert.doesNotMatch(src, /<audio[^>]*autoPlay/, "autoplay would download and play without consent");
});

test("audio is served from the allowlisted media route, not from a public path", () => {
  const keys = readFileSync("app/lib/media-keys.mjs", "utf8");
  assert.match(keys, /"oral\/"/, "oral/ is not allowlisted on the media route");
  for (const p of manifest.pairs) assert.match(p.file, /^\/media\/oral\//, `${p.file} bypasses the media route`);
});
