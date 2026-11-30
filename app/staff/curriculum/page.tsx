import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readCurrentSessionActor } from "../../lib/staff-auth.mjs";
import { staffLessons, type StaffLesson } from "../../lib/staff-lesson-repo";
import { MathBlock, Prose } from "../../components/math";
import type { Block } from "../../components/lesson-experience";

export const dynamic = "force-dynamic";
export const metadata = { title: "Curriculum review · Alice Academy" };

function blocksFor(lesson: StaffLesson): Block[] {
  const blocks = (lesson.draft as { blocks?: Block[] }).blocks;
  return Array.isArray(blocks) ? blocks : [];
}

function questionsFor(lesson: StaffLesson) {
  const practice = blocksFor(lesson).flatMap(block => block.type === "practice" ? block.questions : []);
  return practice.length ? practice : lesson.draft.questions;
}

function InspectionBlock({ block }: { block: Block }) {
  switch (block.type) {
    case "objectives":
      return <section><h3>Objectives</h3><ul className="curriculum-list">
        {block.items.map((item, i) => <li key={i}><Prose text={item} /></li>)}
      </ul></section>;
    case "section":
      return <section><h3>{block.heading}</h3>
        {block.paras?.map((p, i) => <Prose key={i} text={p} />)}
        {block.math && <MathBlock tex={block.math} />}
        {block.note && <Prose text={block.note} />}
      </section>;
    case "worked":
      return <section className="curriculum-worked"><h3>Worked example</h3><Prose text={block.title} />
        <ol>{block.steps.map((step, i) => <li key={i}>
          {step.text && <Prose text={step.text} />}
          {step.math && <MathBlock tex={step.math} />}
        </li>)}</ol>
        {block.answer && <Prose text={block.answer} />}
      </section>;
    case "figure":
      // SVG is an image resource, not executable markup in the privileged staff document.
      return <figure className="curriculum-figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img style={{ maxWidth: "100%", height: "auto" }} src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(block.svg)}`} alt={block.caption || "Lesson diagram"} />
        {block.caption && <figcaption><Prose text={block.caption} /></figcaption>}
      </figure>;
    case "mistakes":
      return <section><h3>Common mistakes</h3>{block.items.map((item, i) =>
        <article key={i}><strong>Incorrect</strong><Prose text={item.wrong} />
          <strong>Why</strong><Prose text={item.why} />
          <strong>Correction</strong><Prose text={item.right} /></article>)}</section>;
    case "practice":
      return null;
    default:
      return <p className="staff-alert">Unsupported lesson block. Inspect the lesson record before approving.</p>;
  }
}

export default async function CurriculumReview() {
  const actor = await readCurrentSessionActor(new Request("https://staff.internal/curriculum", { headers: await headers() }));
  if (!actor) redirect("/staff/login");
  const result = await staffLessons.list(actor);
  if (!result.ok) return <><h1>Curriculum review</h1><p className="staff-alert">{result.error}</p></>;

  // The existing staff repository checks active membership and role-specific visibility
  // on both list and get. Never fall back to the public publication pointer here.
  const visible = result.value.filter(lesson => lesson.state !== "archived");
  const records = await Promise.all(visible.map(lesson => staffLessons.get(actor, lesson.id)));
  const lessons = records.flatMap(record => record.ok ? [record.value] : []);
  const failed = records.length - lessons.length;
  const canReview = actor.role === "reviewer" || actor.role === "admin";
  const states = [
    ["draft", "draft"], ["submitted", "awaiting review"], ["approved", "approved"],
    ["changes_requested", "changes requested"], ["published", "published"],
  ] as const;
  const questionCount = lessons.reduce((n, lesson) => n + questionsFor(lesson).length, 0);
  const figureCount = lessons.reduce((n, lesson) => n + blocksFor(lesson).filter(b => b.type === "figure").length, 0);

  return <>
    <header className="staff-header"><div>
      <p className="eyebrow">Academic review</p><h1>Curriculum</h1>
      <p>Inspect the latest authorized revisions before publication. Decisions remain in the existing review workflow.</p>
    </div><Link className="staff-button" href={canReview ? "/staff/review" : "/staff"} prefetch={false}>{canReview ? "Review queue" : "Teacher workspace"}</Link></header>
    <section className="staff-panel"><h2>Progress</h2>
      <ul className="staff-stats">
        {states.map(([state, label]) => <li key={state}><strong>{lessons.filter(l => l.state === state).length}</strong><span>{label}</span></li>)}
        <li><strong>{questionCount}</strong><span>questions</span></li>
        <li><strong>{figureCount}</strong><span>diagrams</span></li>
      </ul>
      {failed > 0 && <p className="staff-alert" role="alert">{failed} lesson records could not be loaded. Counts exclude these records. Reload before reviewing.</p>}
      {!lessons.length && !failed && <p>No lesson revisions are available to your account.</p>}
    </section>
    {lessons.map(lesson => {
      const blocks = blocksFor(lesson);
      const questions = questionsFor(lesson);
      const reviewable = canReview && (lesson.state === "submitted" || lesson.state === "approved");
      return <section className="staff-panel" key={lesson.revisionId}>
        <div className="curriculum-head"><h2>{lesson.title}</h2><span>{lesson.state.replaceAll("_", " ")}</span></div>
        <p className="curriculum-slug">Revision {lesson.revisionId}</p>
        <details><summary>Inspect lesson and answer key ({questions.length} questions)</summary>
          {lesson.syllabusMappings.map((mapping, i) => <p key={i}>{mapping.exam.toUpperCase()} · {mapping.syllabusEdition} · {mapping.objectiveReference}</p>)}
          {blocks.length ? blocks.map((block, i) => <InspectionBlock key={i} block={block} />) : <Prose text={lesson.draft.notes} />}
          <h3>Answer key</h3>
          <ol className="curriculum-questions">
            {questions.map((q, i) => <li key={i}>
              <Prose className="curriculum-prompt" text={q.prompt} />
              <ol className="curriculum-options" type="A">{q.options.map((option, index) =>
                <li key={index} className={index === q.answer ? "correct" : undefined}>
                  <Prose text={option} />{index === q.answer && <strong>Correct answer</strong>}
                </li>)}</ol>
              {q.explanation && <Prose text={q.explanation} />}
            </li>)}
          </ol>
        </details>
        <p className="curriculum-actions">
          <Link className="staff-button" href={`/staff/lessons/${encodeURIComponent(lesson.id)}`} prefetch={false}>Open lesson record</Link>
          {reviewable && <Link className="staff-button secondary" href={`/staff/review/${encodeURIComponent(lesson.id)}`} prefetch={false}>Review this lesson</Link>}
        </p>
      </section>;
    })}
  </>;
}
