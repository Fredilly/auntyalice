/** Pure helpers for the anonymous local CBT attempt history. */
export const MAX_ATTEMPTS = 20;

/** Keep newest first, capped; rejects malformed records. */
export function appendAttempt(list, attempt, max = MAX_ATTEMPTS) {
  if (!attempt || typeof attempt !== "object") return Array.isArray(list) ? list : [];
  if (!Number.isFinite(attempt.total) || attempt.total <= 0 || !Number.isFinite(attempt.correct)) {
    return Array.isArray(list) ? list : [];
  }
  const total = Math.max(1, Math.round(attempt.total));
  const correct = Math.max(0, Math.min(total, Math.round(attempt.correct)));
  const clean = {
    subject: typeof attempt.subject === "string" && attempt.subject ? attempt.subject : "Practice",
    total,
    correct,
    percent: Math.round((correct / total) * 100),
    preview: Boolean(attempt.preview),
    at: Number.isFinite(attempt.at) ? attempt.at : Date.now(),
  };
  return [clean, ...(Array.isArray(list) ? list : [])].slice(0, max);
}

/** Best and most recent percentage for a subject (matching preview flag). */
export function bestAttempt(list, subject, preview = false) {
  const rows = (Array.isArray(list) ? list : []).filter((a) => a && a.subject === subject && Boolean(a.preview) === Boolean(preview));
  if (!rows.length) return null;
  return rows.reduce((best, row) => (row.percent > best.percent ? row : best), rows[0]);
}
