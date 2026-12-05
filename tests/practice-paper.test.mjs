import test from "node:test";
import assert from "node:assert/strict";
import { buildPracticePaper, previewQuestionBank } from "../app/lib/practice-paper.mjs";
import { questionsForSubject } from "../app/lib/subjects.mjs";
import { isPublicDemo } from "../app/lib/preview-designation.mjs";
const bank=previewQuestionBank();
test("papers draw only from designated public content",()=>{
  assert.ok(bank.length > 0, "the practice bank is empty");
  for(const subject of ["mathematics","english"]) {
    const pool=questionsForSubject(bank,subject);
    const paper=buildPracticePaper(pool,20);
    // Unapproved lessons must never reach a practice paper, so length is bounded by what the
    // designation actually allows rather than by a number we wish we had.
    assert.ok(paper.length>0 && paper.length<=20, `${subject} paper length ${paper.length}`);
    assert.ok(paper.every(q=>isPublicDemo(q.slug)), 'unapproved content leaked into a paper');
    assert.equal(new Set(paper.map(q=>q.id)).size, paper.length, "duplicate questions in one paper");
    assert.ok(paper.every(q=>q.subject===subject), "mixed subjects in one paper");
  }
  const bio=buildPracticePaper(questionsForSubject(bank,"biology"),20);
  assert.ok(bio.every(q=>isPublicDemo(q.slug)), 'unapproved biology question in a paper');
});
test("duplicates and invalid answer keys cannot enter a paper",()=>{
 const q=bank[0];
 assert.deepEqual(buildPracticePaper([q,q,{...q,id:"invalid",answer:99}],20),[q]);
});
