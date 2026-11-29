"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

/**
 * Timed examination. Everything the student does is saved locally as they go, so a lost
 * connection, a dead battery or a closed tab resumes where they stopped — which is the
 * normal condition for a Nigerian mobile learner, not an edge case.
 *
 * Questions are original practice items authored for the lessons, so no past-paper
 * licensing is involved. No registration is required or requested.
 */
const KEY = "alice.cbt.v1";

export type Question = {
  id: string; prompt: string; options: string[]; answer: number;
  explanation?: string; lesson: string; slug: string;
};

type Saved = { answers: Record<string, number>; flags: string[]; index: number; done?: boolean; savedAt?: number };
type TopicRow = { slug: string; lesson: string; total: number; correct: number };

export default function CbtExam({ questions, minutes = 30 }: { questions: Question[]; minutes?: number }) {
  const total = questions.length;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [submittedAt, setSubmittedAt] = useState<Date | null>(null);
  const [reason, setReason] = useState("");
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);

  // restore an interrupted sitting
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      const state: Saved = JSON.parse(raw);
      if (!state || state.done || !state.answers) return;
      if (Date.now() - (state.savedAt ?? 0) > 1000 * 60 * 60 * 12) return;
      setSaved(state);
    } catch {}
  }, []);

  const persist = useCallback((next: Partial<Saved>) => {
    try { window.localStorage.setItem(KEY, JSON.stringify({ ...next, savedAt: Date.now() })); } catch {}
  }, []);

  const finish = useCallback((why: string) => {
    if (tick.current) clearInterval(tick.current);
    tick.current = null;
    setRunning(false);
    setDone(true);
    setReason(why);
    setSubmittedAt(new Date());
    try { window.localStorage.removeItem(KEY); } catch {}
  }, []);

  useEffect(() => {
    if (!running || done) return;
    tick.current = setInterval(() => {
      setLeft((s) => {
        if (s <= 1) { finish("Time is up — the paper was submitted automatically."); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => { if (tick.current) clearInterval(tick.current); };
  }, [running, done, finish]);

  const current = questions[index];
  const answered = Object.keys(answers).length;

  function choose(optionIndex: number) {
    if (done) return;
    const next = { ...answers, [current.id]: optionIndex };
    setAnswers(next);
    persist({ answers: next, flags, index });
  }

  function toggleFlag() {
    if (done) return;
    const next = flags.includes(current.id) ? flags.filter((f) => f !== current.id) : [...flags, current.id];
    setFlags(next);
    persist({ answers, flags: next, index });
  }

  function go(i: number) {
    setIndex(i);
    persist({ answers, flags, index: i });
  }

  function submit() {
    finish("You submitted the paper.");
  }

  const result = useMemo(() => {
    if (!done) return null;
    let score = 0;
    const byTopic = new Map<string, TopicRow>();
    for (const q of questions) {
      const correct = answers[q.id] === q.answer;
      if (correct) score++;
      const row = byTopic.get(q.slug) ?? { slug: q.slug, lesson: q.lesson, total: 0, correct: 0 };
      row.total++;
      if (correct) row.correct++;
      byTopic.set(q.slug, row);
    }
    const topics = [...byTopic.values()].sort((a, b) => a.correct / a.total - b.correct / b.total);
    return { score, topics, percent: total ? Math.round((score / total) * 100) : 0 };
  }, [done, questions, answers, total]);

  if (saved && !running && !done) {
    return (
      <section className="cbt-shell">
        <h1 className="cbt-title">Resume your paper?</h1>
        <p className="cbt-note">
          You answered {Object.keys(saved.answers).length} of {total} questions and have not submitted.
        </p>
        <div className="cbt-actions">
          <button className="cbt-primary" onClick={() => { setAnswers(saved.answers); setFlags(saved.flags ?? []); setIndex(saved.index ?? 0); setSaved(null); setRunning(true); }}>
            Continue where I stopped
          </button>
          <button className="cbt-ghost" onClick={() => { try { window.localStorage.removeItem(KEY); } catch {} setSaved(null); }}>
            Start a fresh paper
          </button>
        </div>
      </section>
    );
  }

  if (!running && !done) {
    return (
      <section className="cbt-shell">
        <h1 className="cbt-title">Mathematics mock examination</h1>
        <p className="cbt-note">{total} questions · {minutes} minutes · you may flag questions and return to them. Answers save as you go, so you can stop and come back.</p>
        <p className="cbt-note cbt-soft">Every question comes from a lesson in the Academy, and every answer is explained.</p>
        <button className="cbt-primary" onClick={() => { setRunning(true); persist({ answers: {}, flags: [], index: 0 }); }}>
          Start timed paper
        </button>
      </section>
    );
  }

  if (done && result) {
    return (
      <section className="cbt-shell">
        <header className="cbt-result-head">
          <div>
            <p className="cbt-kicker">{reason}</p>
            <h1 className="cbt-title">{result.score} / {total}</h1>
            <p className="cbt-note">{result.percent}% · {submittedAt?.toLocaleTimeString?.() ?? ""}</p>
          </div>
          <a className="cbt-primary" href="/learn">Back to lessons</a>
        </header>

        <h2 className="cbt-h2">Where to revise next</h2>
        <ul className="cbt-topics">
          {result.topics.map((t) => (
            <li key={t.slug} className={t.correct === t.total ? "cbt-topic good" : "cbt-topic"}>
              <span className="cbt-topic-name">{t.lesson}</span>
              <span className="cbt-topic-score">{t.correct}/{t.total}</span>
              {t.correct < t.total && <a className="cbt-topic-link" href={`/learn/lesson/${t.slug}`}>Revise this topic →</a>}
            </li>
          ))}
        </ul>

        <h2 className="cbt-h2">Every answer, explained</h2>
        <ol className="cbt-review">
          {questions.map((q) => {
            const chosen = answers[q.id];
            const right = chosen === q.answer;
            return (
              <li key={q.id} className={right ? "cbt-q right" : "cbt-q wrong"}>
                <p className="cbt-q-prompt">{q.prompt}</p>
                <p className="cbt-q-line">
                  Your answer: <strong>{chosen === undefined ? "not answered" : q.options[chosen]}</strong>
                  {!right && <> · Correct: <strong>{q.options[q.answer]}</strong></>}
                </p>
                {q.explanation && <p className="cbt-q-why">{q.explanation}</p>}
                {!right && <a className="cbt-topic-link" href={`/learn/lesson/${q.slug}`}>Open the lesson →</a>}
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  const mins = Math.floor(left / 60);
  const secs = String(left % 60).padStart(2, "0");
  const low = left <= 300;

  return (
    <section className="cbt-shell cbt-live">
      <header className="cbt-bar">
        <div className={low ? "cbt-clock low" : "cbt-clock"} aria-live="polite" aria-label={`${mins} minutes ${secs} seconds remaining`}>
          {mins}:{secs}
        </div>
        <div className="cbt-progress">
          <span>{answered}/{total} answered</span>
          <span>{flags.length} flagged</span>
        </div>
        <button className="cbt-submit" onClick={submit}>Submit</button>
      </header>

      <nav className="cbt-grid" aria-label="Question navigation">
        {questions.map((q, i) => {
          const cls = [
            "cbt-dot",
            i === index ? "current" : "",
            answers[q.id] !== undefined ? "answered" : "",
            flags.includes(q.id) ? "flagged" : "",
          ].filter(Boolean).join(" ");
          return (
            <button key={q.id} className={cls} onClick={() => go(i)} aria-label={`Question ${i + 1}${answers[q.id] !== undefined ? ", answered" : ""}${flags.includes(q.id) ? ", flagged" : ""}`}>
              {i + 1}
            </button>
          );
        })}
      </nav>

      <article className="cbt-question">
        <p className="cbt-kicker">Question {index + 1} of {total} · {current.lesson}</p>
        <h1 className="cbt-prompt">{current.prompt}</h1>
        <div className="cbt-options">
          {current.options.map((opt, i) => (
            <button
              key={i}
              className={answers[current.id] === i ? "cbt-option chosen" : "cbt-option"}
              onClick={() => choose(i)}
              aria-pressed={answers[current.id] === i}
            >
              <span className="cbt-letter">{"ABCD"[i]}</span>
              <span>{opt}</span>
            </button>
          ))}
        </div>
      </article>

      <footer className="cbt-foot">
        <button className="cbt-ghost" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0}>Previous</button>
        <button className={flags.includes(current.id) ? "cbt-flag on" : "cbt-flag"} onClick={toggleFlag}>
          {flags.includes(current.id) ? "Flagged" : "Flag for later"}
        </button>
        <button className="cbt-primary" onClick={() => go(Math.min(total - 1, index + 1))} disabled={index === total - 1}>Next</button>
      </footer>
    </section>
  );
}
