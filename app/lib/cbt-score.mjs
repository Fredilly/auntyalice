/**
 * Scoring for the timed examination. Pure, so the rules can be tested without a browser.
 *
 * Unanswered is its own outcome: a student who ran out of time has not demonstrated
 * weakness in a topic, they simply did not attempt it. Treating those as wrong tells them
 * to revise things they may already know.
 */
export function scorePaper(questions, answers) {
  let correct = 0, wrong = 0, unanswered = 0;
  const byTopic = new Map();
  for (const q of questions) {
    const chosen = answers[q.id];
    const attempted = Number.isInteger(chosen);
    const right = attempted && chosen === q.answer;
    if (!attempted) unanswered++; else if (right) correct++; else wrong++;

    const row = byTopic.get(q.slug) ?? { slug: q.slug, lesson: q.lesson, correct: 0, wrong: 0, unanswered: 0, total: 0 };
    row.total++;
    if (!attempted) row.unanswered++; else if (right) row.correct++; else row.wrong++;
    byTopic.set(q.slug, row);
  }
  const topics = [...byTopic.values()].map((t) => ({
    ...t,
    // weakness needs evidence: one wrong answer and nothing right in the topic
    weak: t.wrong > 0 && t.correct === 0,
    attempted: t.correct + t.wrong,
  })).sort((a, b) => {
    const pa = a.attempted ? a.correct / a.attempted : -1;
    const pb = b.attempted ? b.correct / b.attempted : -1;
    return pa - pb;
  });
  return { correct, wrong, unanswered, total: questions.length, percent: questions.length ? Math.round((correct / questions.length) * 100) : 0, topics };
}

/** Auto-submit threshold: the paper closes at zero, and warns under five minutes. */
export function clockState(secondsLeft) {
  if (secondsLeft <= 0) return "expired";
  if (secondsLeft <= 300) return "low";
  return "normal";
}
