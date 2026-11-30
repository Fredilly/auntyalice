/**
 * Saved-attempt identity and validation.
 *
 * A single storage key meant an English paper could resume over a Mathematics one: the
 * answers, flags and cursor all leaked between papers. Each attempt is now keyed by the
 * subject and the exact set of questions, so switching papers starts clean, and a restored
 * state is validated against the paper actually on screen before any of it is trusted.
 */

export function paperKey(subject, questions) {
  // identity is the question ids *and* their content: rewriting an option must not let an
  // old attempt resume against text the student never saw
  const ids = questions
    .map((q) => `${q.id}:${q.prompt ?? ""}:${(q.options ?? []).join("\u0001")}:${q.answer ?? ""}`)
    .sort()
    .join("|");
  let h = 0;
  for (let i = 0; i < ids.length; i++) h = (h * 31 + ids.charCodeAt(i)) | 0;
  const set = Math.abs(h).toString(36).slice(0, 8);
  return `alice.cbt.${subject || "all"}.${set}`;
}

/**
 * Keep only answers and flags that refer to questions in this paper, drop indices that do
 * not exist, and keep the clock inside sane bounds. Anything doubtful is discarded rather
 * than surfaced as a phantom answer.
 */
export function sanitizeSaved(saved, questions, totalSeconds) {
  const byId = new Map(questions.map((q) => [q.id, q]));
  const answers = {};
  const savedAnswers = saved?.answers ?? {};
  for (const [id, choice] of Object.entries(savedAnswers)) {
    const q = byId.get(id);
    if (!q) continue;
    if (!Number.isInteger(choice) || choice < 0 || choice >= q.options.length) continue;
    answers[id] = choice;
  }
  const flags = Array.isArray(saved?.flags) ? saved.flags.filter((f) => byId.has(f)) : [];
  const index = Number.isInteger(saved?.index) && saved.index >= 0 && saved.index < questions.length ? saved.index : 0;
  // remaining time survives a resume; a missing or nonsensical value falls back to full
  let left = Number.isInteger(saved?.left) ? saved.left : totalSeconds;
  if (left < 0 || left > totalSeconds) left = totalSeconds;
  return { answers, flags, index, left };
}
