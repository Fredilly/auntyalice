import type { Metadata } from "next";
import AcademyAction from "../../components/academy-action";
import { IconDoc } from "../../components/icons";
import TimedMock from "../../components/timed-mock";
import { buildPracticePaper, previewQuestionBank } from "../../lib/practice-paper.mjs";
import { questionsForSubject } from "../../lib/subjects.mjs";
import { listPublishedQuestions } from "../../lib/public-lessons.mjs";

export const metadata: Metadata = {
  title: "Timed mock",
  description: "A timed mock examination built from published Alice Academy practice questions.",
};

export const dynamic = "force-dynamic";

export default async function Mock() {
  const questions = await listPublishedQuestions();
  // a full mock is 20 questions; shuffle deterministically per load is unnecessary here
  const approved = buildPracticePaper(questionsForSubject(questions, "mathematics"), 20);
  const preview = approved.length < 20;
  const mock = preview ? buildPracticePaper(questionsForSubject(previewQuestionBank(), "mathematics"), 20) : approved;
  return (
    <main id="main" className="shell">
      <section className="page-intro">
        <p className="eyebrow">PRACTICE · TIMED</p>
        <h1>Mock examination.</h1>
        <p>
          Original practice questions written for the Academy, under exam timing. Not a past paper —
          answers are hidden until you submit, and every one is explained afterwards.
        </p>
        <AcademyAction href="/learn/past-papers" title="Official past-paper sources" description="Browse official examination resources" icon={<IconDoc />} />
      </section>
      <section className="section">
        {preview && <p className="preview-notice">Mathematics learning preview · awaiting independent academic review. Results are not saved to approved progress.</p>}
        <p><a className="text-link" href="/learn/exam">Choose a subject or resume a practice paper</a></p>
        <TimedMock questions={mock} minutes={20} title="Mathematics practice mock" preview={preview} />
      </section>
    </main>
  );
}
