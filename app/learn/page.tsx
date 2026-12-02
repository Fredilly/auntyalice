import type { Metadata } from "next";
import Link from "next/link";
import LearningDashboard from "../components/learning-dashboard";
import { listPublishedLessons } from "../lib/public-lessons.mjs";
import { SUBJECTS, subjectOfLesson } from "../lib/subjects.mjs";

export const metadata: Metadata = {
  title: "Alice Academy",
  description: "Free lessons, diagnostics, revision and timed mocks for WAEC, NECO and JAMB candidates.",
};

export const dynamic = "force-dynamic";

export default async function Academy() {
  const lessons = await listPublishedLessons();
  const counts = new Map<string, number>();
  for (const lesson of lessons) {
    const subject = subjectOfLesson(lesson);
    counts.set(subject, (counts.get(subject) ?? 0) + 1);
  }
  return (
    <main id="main" className="shell dash-shell">
      <header className="dash-top">
        <p className="dash-eyebrow">ALICE ACADEMY</p>
        <h1>Your learning space.</h1>
        <p className="dash-muted">
          Free lessons and practice for Nigerian examinations. No account, no payment — progress is stored on
          this device only.
        </p>
        <Link className="text-link" href="/learn/search">Search all lessons</Link>
      </header>
      <nav className="subject-strip" aria-label="Subjects">
        {SUBJECTS.map((subject) => {
          const count = counts.get(subject.id) ?? 0;
          return (
            <Link key={subject.id} href={`/learn/subject/${subject.id}`}>
              <strong>{subject.name}</strong>
              <span>{count ? `${count} lesson${count === 1 ? "" : "s"}` : "Lessons coming soon"}</span>
            </Link>
          );
        })}
        <a href="/learn/exam">
          <strong>Mock exams</strong>
          <span>Timed papers by subject</span>
        </a>
      </nav>

      <p className="preview-notice">Learning previews are available while independent academic review is pending. Preview lessons are not verified against official exam syllabuses.</p>
      <LearningDashboard lessons={lessons} />
    </main>
  );
}
