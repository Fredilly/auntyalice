import type { Metadata } from "next";
import Link from "next/link";
import LearningDashboard from "../components/learning-dashboard";
import { listPublishedLessons } from "../lib/public-lessons.mjs";
import { subjectOf } from "../lib/subjects.mjs";

export const metadata: Metadata = {
  title: "Alice Academy",
  description: "Free lessons, diagnostics, revision and timed mocks for WAEC, NECO and JAMB candidates.",
};

export const dynamic = "force-dynamic";

export default async function Academy() {
  const lessons = await listPublishedLessons();
  const mathsCount = lessons.filter((lesson: { slug: string }) => subjectOf(lesson.slug) === "mathematics").length;
  const englishCount = lessons.filter((lesson: { slug: string }) => subjectOf(lesson.slug) === "english").length;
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
        <a href="/learn/subject/mathematics">
          <strong>Mathematics</strong>
          <span>{mathsCount ? `${mathsCount} lesson${mathsCount === 1 ? "" : "s"}` : "Lessons coming soon"}</span>
        </a>
        <a href="/learn/subject/english">
          <strong>English Language</strong>
          <span>{englishCount ? `${englishCount} lesson${englishCount === 1 ? "" : "s"}` : "Lessons coming soon"}</span>
        </a>
        <a href="/learn/exam">
          <strong>Mock exams</strong>
          <span>Timed papers by subject</span>
        </a>
      </nav>

      <LearningDashboard lessons={lessons} />
    </main>
  );
}
