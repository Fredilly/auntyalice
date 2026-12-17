import { exams } from "../../lib/catalog";
import { staffLessons, type ReviewQueueLesson } from "../../lib/staff-lesson-repo";
import { isIndependentReviewer } from "../../lib/review-flow.mjs";
import { filterReviewQueue, normaliseFilters, queueSummary } from "../../lib/review-queue.mjs";
import { SUBJECT_LABELS, subjectLabelOf } from "../../lib/curriculum-index.mjs";
import ReviewQueueClient, { type QueueItem } from "./review-queue-client";
import { reviewActor } from "./review-context";

const dateFormat = new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "UTC" });

function examLabelFor(lesson: ReviewQueueLesson) {
  return exams.filter((exam) => lesson.examTracks.includes(exam.slug)).map((exam) => exam.name).join(", ")
    || "No exam tracks selected";
}

function toQueueItem(lesson: ReviewQueueLesson, actor: Awaited<ReturnType<typeof reviewActor>>): QueueItem {
  return {
    id: lesson.id,
    revisionId: lesson.revisionId,
    title: lesson.title,
    state: lesson.state === "approved" ? "approved" : "submitted",
    submittedAt: lesson.submittedAt,
    submittedLabel: dateFormat.format(new Date(lesson.submittedAt)),
    summary: lesson.summary,
    examLabel: examLabelFor(lesson),
    canReview: isIndependentReviewer(actor, lesson),
    flags: lesson.flags,
  };
}

export default async function ReviewQueue({ searchParams }: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const actor = await reviewActor();
  const params = normaliseFilters((await searchParams) ?? {});
  const result = await staffLessons.listForReview(actor);

  if (!result.ok) {
    return (
      <>
        <h1>Lesson review queue</h1>
        <p className="staff-alert">{result.error}</p>
      </>
    );
  }

  const all = result.value;
  const filtered = filterReviewQueue(all, params) as ReviewQueueLesson[];
  const summary = queueSummary(all);
  const subjects = [...new Set(all.map((lesson) => lesson.subject))].sort();

  return (
    <>
      <h1>Lesson review queue</h1>
      <p className="review-summary">
        {summary.total} in the queue · {summary.submitted} waiting for review · {summary.approved} approved for publication
        {summary.flagged ? ` · ${summary.flagged} with automated flags` : ""}
      </p>

      <form className="staff-panel review-filters" method="get" action="/staff/review">
        <label>
          Subject
          <select name="subject" defaultValue={params.subject}>
            <option value="all">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>{SUBJECT_LABELS[subject] ?? subjectLabelOf(subject)}</option>
            ))}
          </select>
        </label>
        <label>
          State
          <select name="state" defaultValue={params.state}>
            <option value="all">Submitted and approved</option>
            <option value="submitted">Waiting for review</option>
            <option value="approved">Approved for publication</option>
          </select>
        </label>
        <label>
          Checks
          <select name="flag" defaultValue={params.flag}>
            <option value="all">All lessons</option>
            <option value="flagged">Flagged exceptions only</option>
            <option value="clean">Passed automated checks</option>
          </select>
        </label>
        <label>
          Search
          <input type="search" name="q" defaultValue={params.q} placeholder="Title or summary" />
        </label>
        <button type="submit" className="staff-button">Filter</button>
        <a className="staff-back" href="/staff/review">Clear filters</a>
      </form>

      {params.flag === "flagged" && filtered.some((lesson) => lesson.flags.length > 0) && (
        <section className="staff-panel">
          <h2>What the flags mean</h2>
          <ul>
            <li><strong>Missing objectives / No worked example or model / Fewer than two common mistakes</strong> — a teaching element is absent.</li>
            <li><strong>Not five practice questions / Question explanation missing / Duplicate or too few options</strong> — the practice bank needs repair.</li>
            <li><strong>Answer positions skewed</strong> — more than 60% of correct answers sit in one option position.</li>
            <li><strong>Thin teaching content</strong> — fewer than 180 words of teaching prose.</li>
          </ul>
        </section>
      )}

      <div className="staff-fields">
        <ReviewQueueClient heading="Waiting for review"
          items={filtered.filter((lesson) => lesson.state === "submitted").map((lesson) => toQueueItem(lesson, actor))} />
        <ReviewQueueClient heading="Approved for publication"
          items={filtered.filter((lesson) => lesson.state === "approved").map((lesson) => toQueueItem(lesson, actor))} />
      </div>
    </>
  );
}
