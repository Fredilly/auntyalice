/** Pure daily-activity helpers for anonymous local progress. No browser or storage access. */
export const DAILY_GOAL = 10;

/** Local calendar day key (YYYY-MM-DD), so "today" matches the student's own clock. */
export function dayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function withActivity(days, at, results) {
  const next = { ...(days ?? {}) };
  const key = dayKey(new Date(at));
  const previous = next[key] ?? { answered: 0, correct: 0 };
  next[key] = {
    answered: previous.answered + results.length,
    correct: previous.correct + results.filter((r) => r.correct).length,
  };
  return next;
}

/**
 * Daily totals and streak from local records only. A day counts when at least one question
 * was answered; the streak is consecutive days ending today, or ending yesterday when today
 * has no activity yet (so it is not declared broken before the student has practised).
 */
export function dailySummary(days, now = new Date(), goal = DAILY_GOAL) {
  const record = days ?? {};
  const today = record[dayKey(now)] ?? { answered: 0, correct: 0 };
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let streak = 0;
  if (!((record[dayKey(cursor)]?.answered ?? 0) > 0)) cursor.setDate(cursor.getDate() - 1);
  while ((record[dayKey(cursor)]?.answered ?? 0) > 0) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return {
    today: today.answered,
    todayCorrect: today.correct,
    goal,
    met: today.answered >= goal,
    percent: Math.min(100, Math.round((today.answered / goal) * 100)),
    streak,
  };
}
