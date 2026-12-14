import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveKey, contentTypeFor} from '../app/lib/media-keys.mjs';

test('public gallery media resolves under the allowlisted campus prefix', () => {
  assert.equal(contentTypeFor('campus/end-of-year/party.mp4'), 'video/mp4');
  assert.equal(contentTypeFor('campus/end-of-year/mascot.webp'), 'image/webp');
  for (const f of ['mascot.webp', 'poster.webp', 'party.mp4']) {
    assert.equal(resolveKey('campus/end-of-year/' + f).ok, true, f);
  }
  assert.equal(resolveKey('campus/end-of-year/../../secret').ok, false);
});

test('school life publishes the 2026 party gallery with deferred video', () => {
  const page = readFileSync('app/school-life/page.tsx', 'utf8');
  assert.match(page, /End-of-Year Party 2026/);
  assert.match(page, /id="gallery"/);
  for (const f of ['mascot.webp', 'poster.webp', 'party.mp4']) {
    assert.ok(page.includes('/media/campus/end-of-year/' + f), f);
  }
  assert.match(page, /preload="none"/);
  assert.doesNotMatch(page, /autoplay/i);
  assert.match(page, /width=\{640\} height=\{360\}/);
});
