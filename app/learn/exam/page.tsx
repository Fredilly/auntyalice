import CbtExam from "../../components/cbt-exam";
import { listPublishedQuestions } from "../../lib/public-lessons.mjs";
import { SUBJECTS, subjectName, questionsForSubject } from "../../lib/subjects.mjs";

export const dynamic = "force-dynamic";

export const metadata = { title: "Mock examination · Alice Academy" };

/**
 * A timed paper built from original practice questions across the published lessons.
 * No registration: the paper is entirely client-side once it is handed over.
 */
export default async function ExamPage({ searchParams }: { searchParams?: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const limit = Math.min(Number(params?.n) || 20, 40);
  const minutes = Math.min(Number(params?.minutes) || Math.max(10, Math.ceil(limit * 1.5)), 90);

  const subject = typeof params?.subject === "string" ? params.subject : "";
  const all = questionsForSubject(await listPublishedQuestions(), subject);
  // stable spread across topics rather than the first N of one lesson
  const byslug = new Map();
  for (const q of all) {
    if (!byslug.has(q.slug)) byslug.set(q.slug, []);
    byslug.get(q.slug).push(q);
  }
  const picked = [];
  let round = 0;
  while (picked.length < limit && round < 12) {
    for (const list of byslug.values()) {
      if (picked.length >= limit) break;
      if (list[round]) picked.push(list[round]);
    }
    round++;
  }

  const chooser = (
    <nav aria-label="Choose a subject" className="subject-picker">
      <a className={!subject ? "active" : undefined} href="/learn/exam">All subjects</a>
      {SUBJECTS.map((s) => (
        <a key={s.id} className={subject === s.id ? "active" : undefined} href={`/learn/exam?subject=${s.id}`}>
          {s.name}
        </a>
      ))}
    </nav>
  );

  if (picked.length === 0) {
    return (
      <section className="cbt-shell">
        {chooser}
        <h1 className="cbt-title">No paper available yet</h1>
        <p className="cbt-note">The question bank is empty. Lessons marked as published supply the questions.</p>
      </section>
    );
  }

  return <CbtExam questions={picked} minutes={minutes} subjectName={subjectName(subject)} chooser={chooser} />;
}
