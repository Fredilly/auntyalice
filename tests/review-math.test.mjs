import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

test('review page renders authored maths through the shared renderer', () => {
  const page = readFileSync('app/staff/review/[id]/page.tsx', 'utf8');
  for (const field of ['draft.notes', 'question.prompt', 'question.explanation']) {
    assert.ok(page.includes('<InlineProse text={' + field + '}') || page.includes('<Prose text={' + field + '}'), field + ' not rendered as prose');
  }
  assert.ok(!page.includes('<h3>{question.prompt}</h3>'), 'raw prompt still printed');
  assert.ok(!page.includes('<p>{question.explanation}</p>'), 'raw explanation still printed');
});