import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ exam: string; subject: string }> }): Promise<Metadata> {
  const { exam, subject } = await params;
  const e = exams.find((x) => x.slug === exam);
  const s = e ? resolveSubject(e.subjects, subject) : null;
  if (!e || !s) return { title: "Subject not found", robots: { index: false, follow: false } };
  // WAEC is the canonical subject hub; NECO/JAMB subject pages list the same lessons.
  const canonical = `/learn/waec/${slugify(s)}`;
  const title = `${s} — ${e.name} lessons and practice`;
  const description = `Free ${e.name} ${s} lessons, explained practice questions and exam-style papers from Alice Academy. No account needed; works on a phone data connection.`;
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "website", title: `${title} | Alice Academy`, description, url: canonical,
      siteName: "Alice Academy", locale: "en_NG",
      images: [{ url: "/media/branding/og-default.jpg", width: 1200, height: 630, alt: `Alice Academy ${s} — ${e.name}` }],
    },
    twitter: { card: "summary_large_image", title: `${title} | Alice Academy`, description, images: ["/media/branding/og-default.jpg"] },
  };
}
import Link from "next/link";
import { exams } from "../../../lib/catalog";
import { resolveSubject } from "../../../lib/subject-aliases.mjs";
import { listLearningLessons } from "../../../lib/public-lessons.mjs";
import { SUBJECTS, subjectOfLesson } from "../../../lib/subjects.mjs";
import { slugify } from "../../../lib/subject-aliases.mjs";
import { AcademyCard } from "../../../components/academy-ui";

/**
 * A subject page with no approved lessons used to say "content in preparation" and stop, which a
 * parent reads as broken. It now says what the learner can actually do today and what is waiting
 * on review — the difference between an empty shelf and a labelled one.
 */
export default async function Subject({ params }: { params: Promise<{ exam: string; subject: string }> }) {
  const { exam, subject } = await params;
  const e = exams.find((x) => x.slug === exam);
  const s = e ? resolveSubject(e.subjects, subject) : null;
  if (!e || !s) notFound();

  // Published lessons come from the same catalogue as /learn and search. The old static
  // demo list linked to a lesson that 404s once it is no longer a public demo.
  const subjectId = SUBJECTS.find(x => x.id === slugify(s) || slugify(x.name) === slugify(s))?.id
    ?? (slugify(s).startsWith("english") ? "english" : slugify(s));
  type Row = { slug: string; title: string; subject?: string | null; preview?: boolean; questions?: number; examTracks?: string[] };
  let all: Row[] = [];
  let unavailable = false;
  try {
    all = (await listLearningLessons()) as unknown as Row[];
  } catch {
    unavailable = true;
  }
  const lessons = all.filter(l => subjectOfLesson(l) === subjectId
    && (l.preview ? ["waec", "neco", "jamb"].includes(exam) : (l.examTracks ?? []).includes(exam)));

  return (
    <main id="main">
      <nav className="av-crumb" aria-label="Breadcrumb">
        <Link href="/learn">Academy</Link><span>/</span>
        <Link href={`/learn/${e.slug}`}>{e.name}</Link><span>/ {s}</span>
      </nav>

      <section className="av-intro">
        <p className="av-kicker">{e.name} · Subject</p>
        <h1>{s}</h1>
        <p>{lessons.length > 0 ? "Start with a sample, then practise the full paper." : "This subject is being prepared for review. Here is what you can use right now."}</p>
      </section>

      {lessons.length > 0 ? (
        <section className="av-section">
          <h2>Try a sample lesson</h2>
          <div className="av-grid">
            {lessons.map((l) => (
              <AcademyCard key={l.slug} href={`/learn/lesson/${l.slug}`} title={l.title}
                description={`${l.questions ?? 0} explained practice questions.`} icon="book"
                tag={l.preview ? "Development sample · not yet reviewed" : "Reviewed and published"} action="Study and practise" />
            ))}
          </div>
        </section>
      ) : null}

      <section className="av-section">
        <h2>Available today, in every subject</h2>
        <div className="av-grid">
          <AcademyCard href={`/learn/exam?subject=${exam === "jamb" ? "english" : "mathematics"}`} title="Timed practice paper"
            description="Twenty exam-style questions with explanations and a topic breakdown." icon="target" tag="Free · no account" action="Sit a paper" />
          <AcademyCard href="/learn/past-papers" title="Past papers"
            description="Where to find official past papers, and what we may host ourselves." icon="book" tag="Links to official sources" action="Browse" />
          {/* The diagnostic needs published questions to exist; offering it before then sends a
              learner to an empty page, which is the failure this whole item is about. */}
          {lessons.length > 0 ? (
            <AcademyCard href="/learn/diagnostic" title="Diagnostic"
              description="Find out which topics are costing you marks before you revise." icon="target" tag="About five minutes" action="Check my level" />
          ) : (
            <AcademyCard href="/learn/past-papers" title="Diagnostic — not yet available"
              description="It ranks you by topic, so it needs published lessons to draw from. Use the past papers meanwhile." icon="target" tag="Available once lessons publish" action="Browse past papers" />
          )}
          <AcademyCard href="/learn" title="Published lessons"
            description="Lessons appear here as teachers approve them. Everything else is still in review." icon="book" tag="Grows with review" action="Back to the Academy" />
        </div>
      </section>

      <section className="av-note">
        <h2>Why is this subject thin?</h2>
        <p>
          Every lesson is written by us and then read by a teacher before it appears. That review is
          the point — it is what stops a wrong answer key reaching a candidate the night before an
          exam. {s} has lessons waiting in that queue.
        </p>
        <Link className="text-link" href="/learn/subjects">Browse other subjects</Link>
      </section>
    </main>
  );
}