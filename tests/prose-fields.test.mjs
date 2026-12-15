import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// Authored fields can carry $…$ maths; these specific ones shipped raw once.
const RAW = [
  ['app/components/lesson-experience.tsx', ['<h2>{block.heading}</h2>', '<h2>{block.title}</h2>', '<p className="lx-essay-prompt">{block.prompt}</p>', '<strong>Examiner looks for:</strong> {c.looks}', '<strong>Weak:</strong> {c.weak}', '<strong>Strong:</strong> {c.strong}', '<p className="lx-task">{block.task}</p>', '<p>{block.transcript}</p>', '<figcaption>{block.caption}</figcaption>']],
  ['app/staff/lessons/[id]/blocks-preview.tsx', ['<figcaption>{block.caption}</figcaption>']],
  ['app/staff/review/[id]/page.tsx', ['<h3>{question.prompt}</h3>', '<p>{question.explanation}</p>', '<p className="staff-review-notes">{draft.notes}</p>']],
];
test('authored lesson fields never render as raw strings', () => {
  for (const [file, bad] of RAW) {
    const src = readFileSync(file, 'utf8');
    for (const b of bad) assert.ok(!src.includes(b), `${file} still renders ${b}`);
    assert.match(src, /InlineProse|Prose/, `${file} lost the shared prose renderer`);
  }
});
