import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");

test("sprint deliverables exist: audio requirements, search console, pilot plan, school content checklist", () => {
  const audio = read("docs/ORAL-AUDIO-REQUIREMENTS.md");
  assert.match(audio, /No API, subscription or paid TTS/);
  assert.match(audio, /english-oral-vowels/);
  assert.match(audio, /cons-think-tin\.wav/);
  assert.match(audio, /ffmpeg only; no network, no paid API/);

  const gsc = read("docs/SEARCH-CONSOLE.md");
  assert.match(gsc, /google-site-verification/);
  assert.match(gsc, /NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION/);
  assert.match(gsc, /sitemap\.xml/);

  const layout = read("app/layout.tsx");
  assert.match(layout, /NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION/);
  assert.match(layout, /verification:\{google:process\.env\.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION\}/);

  const pilot = read("docs/STUDENT-PILOT.md");
  assert.match(pilot, /Baseline assessment/);
  assert.match(pilot, /Daily exit ticket/);
  assert.match(pilot, /No registration/);

  const checklist = read("docs/SCHOOL-CONTENT-CHECKLIST.md");
  assert.match(checklist, /WhatsApp/);
  assert.match(checklist, /app\/lib\/school\.ts/);
});
