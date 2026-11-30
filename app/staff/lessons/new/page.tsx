import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readCurrentSessionActor } from "../../../lib/staff-auth.mjs";
import NewLessonForm from "./new-lesson-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "New lesson · Teacher Studio" };

/**
 * The entry point Teacher Studio was missing: until now a teacher could edit an existing
 * lesson but had no way to start one. Creation goes through the same POST /api/staff/lessons
 * endpoint and the same LessonEditor afterwards — no parallel publishing path.
 */
export default async function NewLesson() {
  const request = new Request("https://staff.internal/lessons/new", { headers: await headers() });
  const actor = await readCurrentSessionActor(request);
  if (!actor) redirect("/staff/login");
  if (actor.role !== "teacher") {
    return (
      <section className="staff-panel">
        <h1>New lesson</h1>
        <p>Only teachers can create lesson drafts. Ask an administrator to change your role.</p>
        <Link className="staff-button" href="/staff">Back to workspace</Link>
      </section>
    );
  }

  return (
    <>
      <header className="staff-header">
        <div>
          <p className="eyebrow">Teacher Studio</p>
          <h1>New lesson</h1>
          <p>Give the lesson a title, a subject and its exam track. You will write the content in the editor, save it as a draft as often as you like, preview it as a student sees it, and submit it for independent review when it is ready.</p>
        </div>
        <Link className="staff-button" href="/staff">Cancel</Link>
      </header>
      <NewLessonForm />
    </>
  );
}
