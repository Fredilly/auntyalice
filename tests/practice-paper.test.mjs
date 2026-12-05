import test from "node:test";
import assert from "node:assert/strict";
import { buildPracticePaper, previewQuestionBank } from "../app/lib/practice-paper.mjs";
import { questionsForSubject } from "../app/lib/subjects.mjs";
const bank=previewQuestionBank();
test("balanced full papers and no invented Biology questions",()=>{
  assert.equal(bank.length,213); // grew with Batch A/B/C preview lessons
  for(const subject of ["mathematics","english"]) {
    const paper=buildPracticePaper(questionsForSubject(bank,subject),20);
    assert.equal(paper.length,20);
    assert.equal(new Set(paper.map(q=>q.id)).size,20);
    assert.ok(paper.every(q=>q.subject===subject));
    assert.equal(new Set(paper.map(q=>q.slug)).size,subject==="mathematics"?20:8);
  }
  assert.equal(buildPracticePaper(questionsForSubject(bank,"biology"),20).length,5);
});
test("duplicates and invalid answer keys cannot enter a paper",()=>{
 const q=bank[0];
 assert.deepEqual(buildPracticePaper([q,q,{...q,id:"invalid",answer:99}],20),[q]);
});
