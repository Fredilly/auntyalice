import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listLearningLessons } from "../../../lib/public-lessons.mjs";
import { SUBJECTS, subjectOfLesson, subjectName } from "../../../lib/subjects.mjs";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://auntyalice.school";

export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }): Promise<Metadata> {
  const { subject } = await params;
  if (!SUBJECTS.some((s) => s.id === subject)) return { title: "Subject not found", robots: { index: false, follow: false } };
  const name = subjectName(subject);
  const title = `${name} — WAEC lessons and practice`;
  const description = `Free WAEC ${name} lessons, worked examples and explained practice questions from Alice Academy. No account needed; works on a low-data phone connection.`;
  const canonical = `${SITE}/learn/waec/${subject}`;
  return {
    title, description,
    alternates: { canonical },
    openGraph: { type: "website", title: title + " | Alice Academy", description, url: canonical, siteName: "Alice Academy", locale: "en_NG", images: [{ url: "/media/branding/og-default.jpg", width: 1200, height: 630, alt: `Alice Academy ${name}` }] },
    twitter: { card: "summary_large_image", title: title + " | Alice Academy", description, images: ["/media/branding/og-default.jpg"] },
  };
}

export const dynamic = "force-dynamic";

type Lesson = { slug: string; title?: string; preview?: boolean; summary?: string };

export function generateStaticParams() {
  return SUBJECTS.map((s) => ({ subject: s.id }));
}

export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  if (!SUBJECTS.some((s) => s.id === subject)) notFound();

  let lessons: Lesson[] = [];
  try {
    lessons = (await listLearningLessons()) as Lesson[];
  } catch {
    lessons = [];
  }
  const mine = lessons.filter((l) => subjectOfLesson(l) === subject);

  return (
    <main id="main" className="shell">
      <p className="eyebrow">Alice Academy</p>
      <h1>{subjectName(subject)}</h1>
      <p className="muted">{mine.length} lesson{mine.length === 1 ? "" : "s"} · <Link className="text-link" href={`/learn/exam?subject=${subject}`}>Sit {subject === "english" ? "an" : "a"} {subjectName(subject)} paper</Link></p>

      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 10, marginTop: 18 }}>
        {mine.map((l) => (
          <li key={l.slug}>
            <Link href={`/learn/lesson/${l.slug}`} style={{ display: "block", padding: 16, background: "#fff", border: "1px solid #E6EDF0", borderRadius: 14 }}>
              <strong>{l.title ?? l.slug}</strong>{l.preview && <span className="muted"> · Learning preview</span>}
              {l.summary ? <span style={{ display: "block", color: "#4A5A5F", fontSize: 14, marginTop: 4 }}>{l.summary}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
      {mine.length === 0 && <p>No lessons in this subject yet.</p>}
    </main>
  );
}
