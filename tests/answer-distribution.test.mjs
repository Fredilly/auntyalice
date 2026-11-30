import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

/**
 * A bank whose key sits at one position teaches guessing, not mathematics.
 *
 * I reported "answer positions spread across A-D" for a batch where all ten answers were B,
 * because I never measured it. These assertions make that claim impossible to repeat: they
 * read the authored seed scripts and the published distribution is checked separately.
 */
const files = readdirSync("scripts")
  .filter((f) => /^seed-waec-(maths|english|biology|chemistry|physics)-batch\d+\.mjs$/.test(f))
  .map((f) => `scripts/${f}`);

function lessonsIn(file) {
  const src = readFileSync(file, "utf8");
  // split on lesson slugs, then read the answers within each lesson's block
  const parts = src.split(/slug:\s*"([a-z0-9-]+)"/).slice(1);
  const out = [];
  for (let i = 0; i < parts.length; i += 2) {
    const slug = parts[i];
    const body = parts[i + 1] ?? "";
    // keys may be bare (hand-written) or quoted (rewritten by JSON.stringify) — both count
    const answers = [...body.matchAll(/["']?answer["']?\s*:\s*(\d)/g)].map((m) => Number(m[1]));
    if (answers.length) out.push({ slug, answers, file });
  }
  return out;
}

const lessons = files.flatMap(lessonsIn);

test("curriculum files are being read", () => {
  assert.ok(lessons.length >= 10, `only found ${lessons.length} lessons`);
  const total = lessons.reduce((n, l) => n + l.answers.length, 0);
  // a parser that silently matches nothing would make every other test vacuous
  assert.ok(total >= 100, `only ${total} answers discovered across ${lessons.length} lessons`);
});

test("no lesson puts every answer at the same position", () => {
  const bad = lessons.filter((l) => new Set(l.answers).size === 1 && l.answers.length > 2);
  assert.deepEqual(bad.map((l) => `${l.slug} (${l.answers.join(",")})`), [],
    "a student could score by always choosing the same letter");
});

test("no lesson concentrates more than 60% of answers at one position", () => {
  const bad = [];
  for (const l of lessons) {
    const counts = {};
    for (const a of l.answers) counts[a] = (counts[a] ?? 0) + 1;
    const top = Math.max(...Object.values(counts));
    if (top / l.answers.length > 0.6 && l.answers.length >= 5) bad.push(`${l.slug} ${top}/${l.answers.length}`);
  }
  assert.deepEqual(bad, [], "answer positions too concentrated");
});
