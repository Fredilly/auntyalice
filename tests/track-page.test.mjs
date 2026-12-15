import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('exam subject page lists published lessons from the live catalogue, not the static demo', () => {
  const src = readFileSync('app/learn/[exam]/[subject]/page.tsx', 'utf8');
  assert.match(src, /listLearningLessons/);
  assert.doesNotMatch(src, /lessonsForTrack|lib\/lessons/);
});
test('learning lessons carry examTracks so track pages can filter', () => {
  const src = readFileSync('app/lib/public-lessons.mjs', 'utf8');
  assert.match(src, /examTracks: exams\.map/);
  assert.match(src, /examTracks: Array\.isArray\(content\.examTracks\)/);
});
