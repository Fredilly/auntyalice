"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SUBJECTS } from "../../../lib/subjects.mjs";

/**
 * Creation form only. Once the draft exists, editing, preview and submission happen in the
 * existing LessonEditor and review queue — nothing here re-implements publishing.
 */
export default function NewLessonForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("mathematics");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function slugify(value: string) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  }

  async function create(event: React.FormEvent) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    const slug = slugify(title);
    const draft = {
      title: title.trim(),
      slug,
      summary: "",
      subject,
      examTracks: ["waec"],
      content: {
        title: title.trim(),
        slug,
        subject,
        examTracks: ["waec"],
        videoId: null,
        notes: "",
        blocks: [],
        questions: [],
      },
    };

    const response = await fetch("/api/staff/lessons", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draft }),
    }).catch(() => null);

    type ApiError = { errors?: Record<string, string>; error?: string };
    type ApiCreated = { lessonId?: string; revisionId?: string; value?: { lessonId?: string; id?: string } };

    if (!response || !response.ok) {
      const body = (await response?.json().catch(() => null)) as ApiError | null;
      const detail = body?.errors ? Object.values(body.errors).join(" ") : body?.error;
      setError(detail || "Could not create the lesson. Check the title and try again.");
      setPending(false);
      return;
    }

    const created = (await response.json().catch(() => null)) as ApiCreated | null;
    const id = created?.lessonId ?? created?.value?.lessonId ?? created?.value?.id;
    setPending(false);
    if (id) router.push(`/staff/lessons/${encodeURIComponent(id)}`);
    else router.push("/staff");
  }

  return (
    <form className="staff-panel" onSubmit={create}>
      <h2>Lesson details</h2>

      <label htmlFor="title">Title</label>
      <input
        id="title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="e.g. Photosynthesis"
        required
        minLength={4}
        style={{ width: "100%", minHeight: 44, marginBottom: 14 }}
      />

      <label htmlFor="subject">Subject</label>
      <select
        id="subject"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        style={{ width: "100%", minHeight: 44, marginBottom: 14 }}
      >
        {SUBJECTS.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <p className="muted">
        The draft is created as WAEC content with an empty body. Add objectives, sections, a
        diagram, worked examples and practice questions in the editor.
      </p>

      {error && <p role="alert" style={{ color: "#B2450C" }}>{error}</p>}

      <button className="staff-button" type="submit" disabled={pending || title.trim().length < 4}>
        {pending ? "Creating…" : "Create draft"}
      </button>
    </form>
  );
}
