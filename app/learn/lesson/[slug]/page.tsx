import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LessonVideo from "../../../components/lesson-video";
import LessonExperience, { type Block } from "../../../components/lesson-experience";
import Practice from "../../../components/practice";
import { RememberLesson } from "../../../components/recent-lesson";
import { exams } from "../../../lib/catalog";
import { getLesson } from "../../../lib/lessons";
import { getPublishedLesson } from "../../../lib/review-flow.mjs";
import { publicLessons } from "../../../lib/staff-lesson-repo";
import { previewLessons } from "../../../lib/preview-library.mjs";
import { isPublicDemo } from "../../../lib/preview-designation.mjs";
import { resolveIdentity } from "../../../lib/identity.mjs";
import { headers } from "next/headers";
import type { PublishedLesson } from "../../../lib/staff-lesson-repo";
import { databaseReachable, listLearningLessons } from "../../../lib/public-lessons.mjs";
import { nextLessonInSubject } from "../../../lib/next-lesson.mjs";
import { subjectOfLesson } from "../../../lib/subjects.mjs";

export const dynamic = "force-dynamic";

function plainText(value: unknown): string {
  return String(value ?? "")
    .replace(/\$([^$]+)\$/g, "$1")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function lessonSummary(lesson: { title?: string; notes?: string; blocks?: unknown[] }): string {
  const blocks = Array.isArray(lesson.blocks) ? lesson.blocks as { type?: string; paras?: string[] }[] : [];
  const section = blocks.find((block) => block?.type === "section" && Array.isArray(block.paras) && block.paras.length);
  const body = plainText(section?.paras?.[0] ?? lesson.notes ?? "");
  const trimmed = body.length > 155 ? `${body.slice(0, 152).trimEnd()}…` : body;
  return trimmed || `Study ${lesson.title ?? "this lesson"} with worked examples, practice questions and explanations on Alice Academy.`;
}

/**
 * Per-lesson title, description, canonical URL and social image. Published lessons are
 * indexable; preview demos stay out of search until a teacher approves them. A non-public
 * preview returns a generic title because its page resolves to 404 for visitors.
 */
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const approved = await getPublishedLesson(publicLessons, slug).catch(() => null);
  const preview = approved ? undefined : previewLessons.find((row) => row.slug === slug && isPublicDemo(slug));
  const lesson = (approved ?? preview?.content) as { title?: string; notes?: string; blocks?: unknown[] } | undefined;
  if (!lesson) return { title: "Lesson not found", robots: { index: false, follow: false } };

  const title = lesson.title ?? slug;
  const description = lessonSummary(lesson);
  const canonical = `/learn/lesson/${slug}`;
  return {
    title: `${title} — WAEC lesson`,
    description,
    alternates: { canonical },
    ...(approved ? {} : { robots: { index: false, follow: true } }),
    openGraph: {
      type: "article",
      title: `${title} | Alice Academy`,
      description,
      url: canonical,
      siteName: "Alice Academy",
      locale: "en_NG",
      images: [{ url: "/media/branding/og-default.jpg", width: 1200, height: 630, alt: `${title} — Alice Academy` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Alice Academy`,
      description,
      images: ["/media/branding/og-default.jpg"],
    },
  };
}

export default async function LessonPage({ params }: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const approved = await getPublishedLesson(publicLessons, slug);
  const preview = !approved ? previewLessons.find(row => row.slug === slug) : undefined;

  // Exclusion from listings is not access control. An unapproved lesson that is not a
  // designated public demo must not be readable at its URL by anyone who guesses the slug.
  if (preview && !isPublicDemo(slug)) {
    const h = await headers();
    const request = new Request("https://staff.local/lesson", { headers: new Headers(h as unknown as HeadersInit) });
    const identity = await resolveIdentity(request);
    if (!identity) notFound();
  }
  const published = approved ?? (preview ? { ...preview.content, slug, version: 1 } as unknown as PublishedLesson : null);
  const sample = !published ? getLesson(slug) : undefined;
  const lesson = published ?? sample;

  // A missing database and a missing lesson both surface as "no published revision".
  // 404 tells a student the lesson does not exist, which is wrong and un-actionable
  // when the real fault is that the Worker has no database credentials.
  if (!lesson) {
    if (await databaseReachable()) notFound();
    return (
      <main id="main" className="shell">
        <p className="eyebrow">ALICE ACADEMY</p>
        <h1>Lessons are temporarily unavailable.</h1>
        <p>
          The Academy cannot reach its lesson library right now. This is a service problem, not a
          missing lesson — try again shortly.
        </p>
        <p><a className="text-link" href="/learn">Back to the Academy</a></p>
      </main>
    );
  }

  // Next lesson within the same subject: published lessons continue to published lessons,
  // preview demos to preview demos. The same function decides both, so the button can never
  // carry a learner from reviewed content into an unreviewed lesson.
  let nextLesson: { slug: string; title: string } | null = null;
  let subjectId: string | null = null;
  if (approved || preview) {
    try {
      const all = await listLearningLessons();
      const plan = nextLessonInSubject(all, slug, {
        preview: Boolean(preview),
        subject: (approved ?? preview?.content)?.subject ?? undefined,
      });
      subjectId = plan.subject;
      nextLesson = plan.next;
    } catch { /* the lesson still renders if the sibling list is unavailable */ }
  }
  // With a single published lesson there is no sibling plan, but the subject link must still
  // resolve so learners can reach the rest of the subject hub.
  if (!subjectId && published) subjectId = subjectOfLesson(published as never) ?? null;

  const tracks = published && exams.filter(exam => published.examTracks.includes(exam.slug)).map(exam => exam.name);
  const lessonKey = published
    ? `${approved ? "published" : "preview"}:${slug}:v${published.version}`
    : `${slug}:v${sample?.version}`;

  return (
    <main id="main" className="shell lesson">
      <RememberLesson slug={slug} />
      <Link className="text-link" href="/learn">Alice Academy</Link>
      <section className="page-intro">
        {sample && <p className="eyebrow">MATHEMATICS / {sample.topic}</p>}
        <h1>{lesson.title}</h1>
        {approved && tracks && <p>{tracks.join(", ") || "No exam tracks selected"}</p>}
        {preview && <p className="preview-notice">Learning preview · awaiting independent academic review. Not verified against an official exam syllabus.</p>}
        {sample?.status === "preview" && (
          <p className="preview-notice">Development sample · awaiting academic review. Not verified against any official exam syllabus.</p>
        )}
        {sample && <p>{sample.objective}</p>}
        <a className="text-link" href={Array.isArray(published?.blocks) ? "#practice-heading" : "#practice-title"}>Jump to practice</a>
        <a
          className="text-link"
          href={`https://wa.me/?text=${encodeURIComponent(`${lesson.title} — free lesson on Alice Academy: https://auntyalice.school/learn/lesson/${slug}`)}`}
          target="_blank"
          rel="noopener noreferrer"
        >Share on WhatsApp</a>
      </section>
      <LessonVideo id={lesson.videoId ?? undefined} />
      {Array.isArray((published as { blocks?: unknown })?.blocks) ? null : (
        <section className="section">
          <h2 className="display">{published ? "Lesson notes" : "Understand the idea."}</h2>
          {published && <p className="published-lesson-notes">{published.notes}</p>}
          {sample?.notes.map(note => <p key={note}>{note}</p>)}
        </section>
      )}
      {sample && (
        <section className="section">
          <h2 className="display">Worked examples.</h2>
          {sample.examples.map(example => (
            <article className="tile example" key={example.prompt}>
              <h3>{example.prompt}</h3>
              <ol>{example.steps.map(step => <li key={step}>{step}</li>)}</ol>
            </article>
          ))}
        </section>
      )}
      {Array.isArray((published as { blocks?: unknown })?.blocks) ? (
        <LessonExperience slug={slug} preview={Boolean(preview)} blocks={(published as unknown as { blocks: Block[] }).blocks}
          nextLesson={nextLesson} subjectHref={subjectId ? `/learn/waec/${subjectId}` : undefined} />
      ) : (
        <Practice key={lessonKey} questions={lesson.questions} lessonKey={lessonKey} showAnswers={Boolean(published)} />
      )}
      <Link className="text-link" href="/learn">Explore other subjects</Link>
    </main>
  );
}
