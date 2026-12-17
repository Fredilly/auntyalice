"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { reviewChecklist } from "../../lib/publishing.mjs";

export interface QueueItem {
  id: string;
  revisionId: string;
  title: string;
  state: "submitted" | "approved";
  submittedAt: string;
  submittedLabel: string;
  summary: string;
  examLabel: string;
  canReview: boolean;
  flags: { code: string; label: string }[];
}

interface BatchResult {
  action: "approve" | "publish";
  succeeded: number;
  failed: number;
  results: { id: string; ok: boolean; error?: string }[];
}

/**
 * Selectable review queue with batch approve / publish. Every item still goes through
 * the same server-side independent-reviewer and revision checks as the single-lesson form.
 */
export default function ReviewQueueClient({ items, heading }: { items: QueueItem[]; heading: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [approval, setApproval] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const toggle = (id: string) => setSelected((previous) => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const allChecked = items.length > 0 && items.every((item) => selected.has(item.id));
  const toggleAll = () => setSelected(allChecked ? new Set() : new Set(items.map((item) => item.id)));
  const chosen = items.filter((item) => selected.has(item.id));
  const reviewable = chosen.filter((item) => item.canReview);
  const approveReady = Object.keys(reviewChecklist).every((key) => approval[key] === true);

  async function run(action: "approve" | "publish") {
    if (busy) return;
    const targets = reviewable.filter((item) => item.state === (action === "approve" ? "submitted" : "approved"));
    if (targets.length === 0) return;
    if (action === "approve" && !approveReady) {
      setError("Tick all five approval checks before approving.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/staff/review/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          items: targets.map((item) => ({ id: item.id, revisionId: item.revisionId })),
          ...(action === "approve" ? { approval } : {}),
        }),
      });
      const result = await response.json() as Partial<BatchResult> & { error?: string };
      if (!response.ok || typeof result.succeeded !== "number") {
        setError(result.error ?? "The batch could not be recorded.");
        return;
      }
      const failures = result.results?.filter((entry) => !entry.ok) ?? [];
      setMessage(`${action === "approve" ? "Approved" : "Published"} ${result.succeeded} of ${targets.length} lesson(s).`
        + (failures.length ? ` ${failures.length} failed: ${failures.slice(0, 3).map((f) => f.error).join("; ")}` : ""));
      setSelected(new Set());
      router.refresh();
    } catch {
      setError("The batch could not be recorded. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="staff-panel" aria-labelledby="queue-heading">
      <div className="review-queue-head">
        <h2 id="queue-heading">{heading} ({items.length})</h2>
        {items.length > 0 && (
          <label className="staff-choice review-check-all">
            <input type="checkbox" checked={allChecked} onChange={toggleAll} /> Select all
          </label>
        )}
      </div>

      {items.length === 0 ? <p>No lessons match these filters.</p> : (
        <>
          {selected.size > 0 && (
            <div className="review-batch" role="group" aria-label="Batch actions">
              <p><strong>{chosen.length}</strong> selected{reviewable.length < chosen.length ? ` — ${chosen.length - reviewable.length} cannot be reviewed by you` : ""}.</p>
              <details>
                <summary>Approval checklist (required to approve)</summary>
                <fieldset disabled={busy}>
                  <legend>Tick all five before batch approval.</legend>
                  {Object.entries(reviewChecklist).map(([key, label]) => (
                    <label className="staff-choice review-check" key={key}>
                      <input type="checkbox" checked={approval[key] === true}
                        onChange={(event) => {
                          const { checked } = event.target;
                          setApproval((previous) => ({ ...previous, [key]: checked }));
                        }} /> {label}
                    </label>
                  ))}
                </fieldset>
              </details>
              <div className="review-batch-buttons">
                <button type="button" className="staff-button" disabled={busy || !approveReady || !reviewable.some((item) => item.state === "submitted")}
                  onClick={() => run("approve")}>Approve selected</button>
                <button type="button" className="staff-button staff-button-secondary" disabled={busy || !reviewable.some((item) => item.state === "approved")}
                  onClick={() => run("publish")}>Publish selected</button>
              </div>
              <div aria-live="polite">
                {busy && <p>Recording decisions…</p>}
                {message && <p className="review-success">{message}</p>}
                {error && <p className="staff-alert" role="alert">{error}</p>}
              </div>
            </div>
          )}

          <ul className="staff-lessons review-list">
            {items.map((item) => (
              <li className={`staff-review-item${selected.has(item.id) ? " review-selected" : ""}`} key={item.id}>
                <label className="staff-choice review-pick">
                  <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggle(item.id)}
                    aria-label={`Select ${item.title}`} />
                </label>
                <div>
                  <Link href={`/staff/review/${encodeURIComponent(item.id)}`} prefetch={false}>{item.title}</Link>
                  <p>Submitted <time dateTime={item.submittedAt}>{item.submittedLabel}</time> · {item.examLabel}</p>
                  {item.flags.length > 0 && (
                    <p className="review-flags">
                      {item.flags.map((flag) => <span className="review-flag" key={flag.code}>{flag.label}</span>)}
                    </p>
                  )}
                  <p>{item.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
