import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readCurrentSessionActor } from "../../lib/staff-auth.mjs";
import { staffLessons } from "../../lib/staff-lesson-repo";
import { getPublishedRevision } from "../../lib/lesson-storage.mjs";

export const dynamic = "force-dynamic";

export const metadata = { title: "Curriculum review · Alice Academy" };

type Block = {
  type: string;
  heading?: string;
  title?: string;
  items?: Array<string | { wrong: string; why: string; right: string }>;
  paras?: string[];
  math?: string;
  note?: string;
  svg?: string;
  caption?: string;
  steps?: Array<{ text: string; math?: string }>;
  questions?: Array<{ id: string; prompt: string; options: string[]; answer: number; explanation?: string }>;
};

type LessonRow = { slug: string; content: { title?: string; blocks?: Block[]; questions?: Block["questions"] } };

/**
 * The mathematics teacher's inspection view: every published lesson, unpacked into what
 * actually gets taught — objectives, diagrams, worked steps, answer keys and explanations —
 * with a direct route into the existing review flow for corrections.
 *
 * Read-only by design: correction requests and approval stay in /staff/review, so there is
 * one approval path, not two.
 */
export default async function CurriculumReview() {
  const request = new Request("https://staff.internal/curriculum", { headers: await headers() });
  const actor = await readCurrentSessionActor(request);
  if (!actor) redirect("/staff/login");

  type Row = { id: string; slug: string; state: string; title: string };
  const result = await staffLessons.list(actor);
  const lessons = ((result.ok ? result.value : []) as Row[]);
  const published = lessons.filter((l) => l.state === "published");
  const inReview = lessons.filter((l) => l.state === "submitted");
  const approved = lessons.filter((l) => l.state === "approved");
  const changes = lessons.filter((l) => l.state === "changes_requested");

  let rows: LessonRow[] = [];
  try {
    const contents = await Promise.all(
      published.map(async (l) => {
        const revision = await getPublishedRevision(l.slug);
        return revision ? { slug: l.slug, content: revision.content ?? {} } : null;
      }),
    );
    rows = contents.filter(Boolean) as LessonRow[];
  } catch {
    rows = [];
  }

  const questions = rows.reduce((n, r) => n + (r.content?.questions?.length ?? 0), 0);
  const figures = rows.reduce(
    (n, r) => n + (r.content?.blocks?.filter((b) => b.type === "figure").length ?? 0), 0);

  return (
    <>
      <header className="staff-header">
        <div>
          <p className="eyebrow">Academic review</p>
          <h1>Curriculum</h1>
          <p>Everything published, unpacked for checking: objectives, diagrams, worked steps, answer keys and explanations.</p>
        </div>
        <Link className="staff-button" href="/staff/review" prefetch={false}>Review queue</Link>
      </header>

      <section className="staff-panel">
        <h2>Progress</h2>
        <ul className="staff-stats">
          <li><strong>{published.length}</strong><span>published</span></li>
          <li><strong>{inReview.length}</strong><span>awaiting review</span></li>
          <li><strong>{approved.length}</strong><span>approved</span></li>
          <li><strong>{changes.length}</strong><span>changes requested</span></li>
          <li><strong>{questions}</strong><span>questions</span></li>
          <li><strong>{figures}</strong><span>diagrams</span></li>
        </ul>
        <p className="muted">Corrections are raised on the lesson's page in the review queue, so every decision keeps the same audit trail.</p>
      </section>

      {rows.length === 0 && (
        <section className="staff-panel">
          <h2>No published content</h2>
          <p>Nothing is published yet, so there is nothing to inspect.</p>
        </section>
      )}

      {rows.map((row) => {
        const blocks = row.content?.blocks ?? [];
        const objectives = blocks.find((b) => b.type === "objectives");
        const figs = blocks.filter((b) => b.type === "figure");
        const worked = blocks.filter((b) => b.type === "worked");
        const mistakes = blocks.filter((b) => b.type === "mistakes");
        const qs = row.content?.questions ?? [];
        const lesson = lessons.find((l) => l.slug === row.slug);

        return (
          <section className="staff-panel" key={row.slug}>
            <div className="curriculum-head">
              <h2>{row.content?.title ?? row.slug}</h2>
              <span className="curriculum-slug">{row.slug}</span>
            </div>
            <p className="muted">
              {qs.length} questions · {figs.length} diagrams · {worked.length} worked examples · {mistakes.length} mistake sets
            </p>

            {objectives?.items && (
              <>
                <h3>Objectives</h3>
                <ul className="curriculum-list">
                  {objectives.items.map((item, i) => (
                    <li key={i}>{typeof item === "string" ? item : null}</li>
                  ))}
                </ul>
              </>
            )}

            {figs.map((f, i) => (
              <figure key={i} className="curriculum-figure">
                <div dangerouslySetInnerHTML={{ __html: f.svg ?? "" }} />
                {f.caption && <figcaption>{f.caption}</figcaption>}
              </figure>
            ))}

            {worked.length > 0 && (
              <>
                <h3>Worked examples</h3>
                {worked.map((w, i) => (
                  <div key={i} className="curriculum-worked">
                    <p><strong>{w.title}</strong></p>
                    <ol>
                      {(w.steps ?? []).map((s, j) => (
                        <li key={j}>{s.text}{s.math ? <code> {s.math}</code> : null}</li>
                      ))}
                    </ol>
                  </div>
                ))}
              </>
            )}

            {qs.length > 0 && (
              <>
                <h3>Answer key</h3>
                <ol className="curriculum-questions">
                  {qs.map((q) => (
                    <li key={q.id}>
                      <p className="curriculum-prompt">{q.prompt}</p>
                      <ol className="curriculum-options" type="A">
                        {q.options.map((opt, i) => (
                          <li key={i} className={i === q.answer ? "correct" : undefined}>
                            {opt}{i === q.answer ? <strong> ← key</strong> : null}
                          </li>
                        ))}
                      </ol>
                      {q.explanation && <p className="muted">{q.explanation}</p>}
                    </li>
                  ))}
                </ol>
              </>
            )}

            <p className="curriculum-actions">
              {lesson
                ? <Link className="staff-button" href={`/staff/lessons/${encodeURIComponent(lesson.id)}`} prefetch={false}>Open lesson record</Link>
                : null}
              <Link className="staff-button secondary" href="/staff/review" prefetch={false}>Raise a correction</Link>
            </p>
          </section>
        );
      })}
    </>
  );
}
