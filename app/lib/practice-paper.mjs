import { previewLessons } from "./preview-library.mjs";
import { subjectOfLesson } from "./subjects.mjs";

import { isPublicDemo } from "./preview-designation.mjs";

export function previewQuestionBank() {
  // Unapproved content must not reach a practice paper merely because it exists.
  return previewLessons.filter(({ slug }) => isPublicDemo(slug)).flatMap(({slug,content}) => (content.questions ?? []).map(q => ({
    ...q, id: slug+":"+q.id, slug, lesson:content.title, subject:subjectOfLesson({slug,subject:content.subject})
  })));
}

/** Stable, topic-balanced paper. At most one question per topic per round. */
export function buildPracticePaper(bank, limit=20) {
  const groups=new Map(), seen=new Set();
  for(const q of bank) {
    if (!q.slug || !q.id || seen.has(q.id) || !Array.isArray(q.options) || !Number.isInteger(q.answer) || q.answer<0 || q.answer>=q.options.length) continue;
    seen.add(q.id);
    const list=groups.get(q.slug) ?? [];
    list.push(q); groups.set(q.slug,list);
  }
  const queues=[...groups.values()];
  const paper=[];
  for(let round=0;paper.length<limit;round++) {
    let added=false;
    for(const queue of queues) {
      if(paper.length>=limit) break;
      if(queue[round]) {paper.push(queue[round]);added=true;}
    }
    if(!added) break;
  }
  return paper;
}
