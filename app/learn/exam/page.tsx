import CbtExam from "../../components/cbt-exam";
import { listPublishedQuestions } from "../../lib/public-lessons.mjs";
import { SUBJECTS, subjectName, questionsForSubject } from "../../lib/subjects.mjs";
import { buildPracticePaper, previewQuestionBank } from "../../lib/practice-paper.mjs";
import "./exam.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Practice examinations · Alice Academy" };

function bounded(value:string|undefined, fallback:number, max:number) {
  const n=Number(value);
  return Number.isInteger(n)&&n>0?Math.min(n,max):fallback;
}
export default async function ExamPage({ searchParams }: { searchParams?: Promise<Record<string,string|undefined>> }) {
  const params=await searchParams;
  const limit=bounded(params?.n,20,40);
  const minutes=bounded(params?.minutes,20,90);
  const subject=SUBJECTS.some(s=>s.id===params?.subject)?params!.subject!:"mathematics";
  const approved=buildPracticePaper(questionsForSubject(await listPublishedQuestions(),subject),limit);
  // Never blend approved and unreviewed questions into an apparently approved paper.
  const preview=approved.length<limit;
  const draft=buildPracticePaper(questionsForSubject(previewQuestionBank(),subject),limit);
  const picked=preview?draft:approved;
  const chooser=<nav aria-label="Choose a subject" className="subject-picker">
    {SUBJECTS.map(s=><a key={s.id} className={subject===s.id?"active":undefined} aria-current={subject===s.id?"page":undefined} href={"/learn/exam?subject="+s.id}>{s.name}</a>)}
  </nav>;
  return <main id="main" className="shell">
    {preview&&<p className="preview-notice">Learning preview · original practice questions awaiting independent academic review. Not an official examination or a verified syllabus paper. Results do not update approved learning progress.</p>}
    {picked.length<limit&&<p className="muted">Only {picked.length} questions are available for this subject. Take a shorter topic practice instead of a full mock.</p>}
    {picked.length?<CbtExam key={subject+":"+preview+":"+limit+":"+minutes} questions={picked} minutes={picked.length<limit?Math.min(minutes,picked.length):minutes} subjectName={subjectName(subject)} chooser={chooser} preview={preview}/>:<>{chooser}<p>No practice questions available yet.</p></>}
  </main>;
}
