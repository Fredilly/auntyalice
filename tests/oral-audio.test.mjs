import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, statSync, existsSync } from "node:fs";

// public/media is a local mirror of the bucket and is gitignored, so the manifest lives in the
// repository and the size check only runs where the mirror exists.
const manifest = JSON.parse(readFileSync("scripts/audio/manifest.json", "utf8"));

test("the audio manifest states its source, accent, rights and review status", () => {
  for (const key of ["kind", "source", "accent", "rights", "review"]) {
    assert.ok(manifest[key] && manifest[key].length > 5, `manifest is missing ${key}`);
  }
  assert.match(manifest.kind, /technical-demonstration/i, "the assets must be labelled as demonstrations, not teaching material");
  assert.match(manifest.review, /NOT academically reviewed/i, "review status must be explicit");
  assert.match(manifest.replaceWith, /teacher recording/i, "the replacement path must be named");
});

test("every asset is small enough for a 3G lesson", () => {
  assert.ok(manifest.vowels.length >= 6, `only ${manifest.vowels.length} vowels in the manifest`);
  assert.ok(manifest.pairs.length >= 3, `only ${manifest.pairs.length} pairs in the manifest`);
  for (const item of [...manifest.vowels, ...manifest.pairs]) {
    assert.ok(item.bytes > 1000, `${item.file} is empty`);
    assert.ok(item.bytes < 60_000, `${item.file} is too large for 3G: ${item.bytes} B`);
    assert.ok(item.mp3, `${item.file} has no MP3 fallback for older iPhones`);
    assert.ok(item.mp3Bytes > 1000 && item.mp3Bytes < 200_000, `${item.mp3} is not a sensible fallback size`);
    if (existsSync("public" + item.file)) {
      assert.equal(statSync("public" + item.file).size, item.bytes, `${item.file} does not match the manifest`);
    }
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
