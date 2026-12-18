"use client";
import "./cbt-extra.css";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { InlineProse } from "./math";
import { scorePaper, clockState } from "../lib/cbt-score.mjs";
import { paperKey, sanitizeSaved } from "../lib/cbt-paper.mjs";
import { lastAttempt, previousBest, recordAttempt, type Attempt } from "../lib/attempts";
import { recordAnswers } from "../lib/progress";

/**
 * Timed examination. Everything the student does is saved locally as they go, so a lost
 * connection, a dead battery or a closed tab resumes where they stopped — which is the
 * normal condition for a Nigerian mobile learner, not an edge case.
 *
 * Questions are original practice items authored for the lessons, so no past-paper
 * licensing is involved. No registration is required or requested.
 */

export type Question = {
  id: string; prompt: string; options: string[]; answer: number;
  explanation?: string; lesson: string; slug: string;
};

type Saved = { answers: Record<string, number>; flags: string[]; index: number; left?: number; deadline?: number; done?: boolean; savedAt?: number };
type TopicRow = { slug: string; lesson: string; total: number; correct: number };

export default function CbtExam({ questions, minutes = 30, subjectName, chooser, preview = false }: { questions: Question[]; minutes?: number; subjectName?: string; chooser?: React.ReactNode; preview?: boolean }) {
  const total = questions.length;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [left, setLeft] = useState(minutes * 60);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [showMap, setShowMap] = useState(false);
  const [submittedAt, setSubmittedAt] = useState<Date | null>(null);
  const [reason, setReason] = useState("");
  const [history, setHistory] = useState<{ last: Attempt | null; best: Attempt | null }>({ last: null, best: null });
  const recorded = useRef(false);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const deadline = useRef(0);
  // one saved attempt per subject and question set, so papers never resume over each other
  const KEY = paperKey((preview ? "preview:" : "approved:") + (subjectName ?? "all") + ":" + minutes, questions);

  // restore an interrupted sitting
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return;
      const state: Saved = JSON.parse(raw);
      if (!state || state.done || !state.answers) return;
      if (Date.now() - (state.savedAt ?? 0) > 1000 * 60 * 60 * 12) return;
      const clean = sanitizeSaved(state, questions, minutes * 60);
      if (typeof state.deadline === "number" && Number.isFinite(state.deadline)) clean.left = Math.max(0, Math.min(clean.left, Math.ceil((state.deadline - Date.now()) / 1000)));
      setSaved({ ...state, ...clean } as Saved);
    } catch {}
  }, []);

  // Attempt history lives on this device only; read after mount so hydration matches the server.
  useEffect(() => {
    const subject = subjectName ?? "Mathematics";
    setHistory({ last: lastAttempt(subject, preview), best: previousBest(subject, preview) });
  }, [subjectName, preview]);

  const persist = useCallback((next: Partial<Saved>) => {
    try { window.localStorage.setItem(KEY, JSON.stringify({ ...next, deadline: deadline.current, left: Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000)), savedAt: Date.now() })); } catch {}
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
    const update = () => {
      const seconds = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) finish("Time is up — the paper was submitted automatically.");
    };
    tick.current = setInterval(update, 250);
    update();
    return () => { if (tick.current) clearInterval(tick.current); };
  }, [running, done, finish]);

  const current = questions[index];
  const answered = Object.keys(answers).length;

  function choose(optionIndex: number) {
    if (done) return;
    const next = { ...answers, [current.id]: optionIndex };
    setAnswers(next);
    persist({ answers: next, flags, index, left });
  }

  function toggleFlag() {
    if (done) return;
    const next = flags.includes(current.id) ? flags.filter((f) => f !== current.id) : [...flags, current.id];
    setFlags(next);
    persist({ answers, flags: next, index, left });
  }

  function go(i: number) {
    setIndex(i);
    persist({ answers, flags, index: i, left });
  }

  function submit() {
    finish("You submitted the paper.");
  }

  const result = useMemo(() => (done ? scorePaper(questions, answers) : null), [done, questions, answers]);

  // On submission: save the sitting and, for approved papers only, merge each answered
  // question into lesson progress. Preview papers never touch approved progress.
  useEffect(() => {
    if (!done || !result || recorded.current) return;
    recorded.current = true;
    const subject = subjectName ?? "Mathematics";
    recordAttempt({ subject, total: result.total, correct: result.correct, preview, at: Date.now() });
    if (!preview) {
      const bySlug = new Map<string, { id: string; correct: boolean }[]>();
      for (const q of questions) {
        const chosen = answers[q.id];
        if (!Number.isInteger(chosen)) continue; // an unattempted question is not evidence
        const list = bySlug.get(q.slug) ?? [];
        list.push({ id: q.id, correct: chosen === q.answer });
        bySlug.set(q.slug, list);
      }
      for (const [slug, list] of bySlug) recordAnswers(slug, list);
    }
  }, [done, result, questions, answers, preview, subjectName]);

  if (saved && !running && !done) {
    return (
      <section className="cbt-shell">
        <h1 className="cbt-title">Resume your paper?</h1>
        <p className="cbt-note">
          You answered {Object.keys(saved.answers).length} of {total} questions and have not submitted.
        </p>
        <div className="cbt-actions">
          <button className="cbt-primary" onClick={() => { setAnswers(saved.answers); setFlags(saved.flags ?? []); setIndex(saved.index ?? 0); const remaining = Math.max(0, Math.min(saved.left ?? minutes * 60, typeof saved.deadline === "number" ? Math.ceil((saved.deadline - Date.now()) / 1000) : minutes * 60)); deadline.current = Date.now() + remaining * 1000; setLeft(remaining); setSaved(null); setRunning(true); }}>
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
        {chooser}
        {preview && <p className="cbt-sample-badge" role="note"><strong>Development sample</strong> · these original questions have not yet passed independent academic review. Your results stay on this device and do not count as approved progress.</p>}
        <h1 className="cbt-title">{subjectName ?? "Mathematics"} {total < 20 ? "topic practice" : "mock examination"}</h1>
        <p className="cbt-note">{total} questions · {minutes} minutes · you may flag questions and return to them. Answers save on this device. You can resume an interrupted paper, but the timer keeps running.</p>
        <p className="cbt-note cbt-soft">Every question comes from a lesson in the Academy, and every answer is explained.</p>
        {history.last && (
          <p className="cbt-note cbt-history">Your last sitting: <strong>{history.last.correct}/{history.last.total}</strong> ({history.last.percent}%){history.best && history.best.percent > history.last.percent ? ` · best ${history.best.percent}%` : ""} · saved on this device.</p>
        )}
        <button className="cbt-primary" onClick={() => { deadline.current = Date.now() + minutes * 60000; setRunning(true); persist({ answers: {}, flags: [], index: 0 }); }}>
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
            <h1 className="cbt-title">{result.correct} / {result.total}</h1>
            {preview && <p className="cbt-sample-badge" role="note"><strong>Development sample result</strong> · not an official grade; questions are awaiting academic review.</p>}
            <p className="cbt-note">{result.percent}% · {submittedAt?.toLocaleTimeString?.() ?? ""}</p>
          </div>
          <a className="cbt-primary" href="/learn">Back to lessons</a>
        </header>

        <ul className="cbt-summary">
          <li className="ok"><strong>{result.correct}</strong><span>correct</span></li>
          <li className="bad"><strong>{result.wrong}</strong><span>wrong</span></li>
          <li className="muted"><strong>{result.unanswered}</strong><span>not attempted</span></li>
        </ul>

        <h2 className="cbt-h2">Where to revise next</h2>
        <ul className="cbt-topics">
          {result.topics.map((t) => (
            <li key={t.slug} className={t.weak ? "cbt-topic weak" : t.correct === t.total ? "cbt-topic good" : "cbt-topic"}>
              <span className="cbt-topic-name">{t.lesson}</span>
              <span className="cbt-topic-score">{t.correct}/{t.total}</span>
              {t.weak && <a className="cbt-topic-link" href={`/learn/lesson/${t.slug}`}>Revise this topic →</a>}
              {!t.weak && t.wrong > 0 && <span className="cbt-topic-note">Partly right — see the ones you missed below.</span>}
              {t.attempted === 0 && <span className="cbt-topic-note">Not attempted — no evidence either way.</span>}
            </li>
          ))}
        </ul>

        <h2 className="cbt-h2">Every answer, explained</h2>
        <ol className="cbt-review">
          {questions.map((q) => {
            const chosen = answers[q.id];
            const attempted = Number.isInteger(chosen);
            const right = attempted && chosen === q.answer;
            return (
              <li key={q.id} className={!attempted ? "cbt-q skipped" : right ? "cbt-q right" : "cbt-q wrong"}>
                <p className="cbt-q-prompt"><InlineProse text={q.prompt} /></p>
                <p className="cbt-q-line">
                  {attempted ? <>Your answer: <strong><InlineProse text={q.options[chosen]} /></strong></> : <em>Not attempted</em>}
                  {!right && <> · Correct: <strong><InlineProse text={q.options[q.answer]} /></strong></>}
                </p>
                {q.explanation && <p className="cbt-q-why"><InlineProse text={q.explanation} /></p>}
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
  const state = clockState(left);

  return (
    <section className="cbt-shell cbt-live">
      {preview && <p className="cbt-sample-badge" role="note"><strong>Development sample</strong> · not yet academically reviewed.</p>}
      <header className="cbt-bar">
        <div className={state === "low" ? "cbt-clock low" : "cbt-clock"} aria-live="polite" aria-label={`${mins} minutes ${secs} seconds remaining`}>
          {mins}:{secs}
        </div>
        <div className="cbt-progress">
          <span>{answered}/{total} answered</span>
          <span>{flags.length} flagged</span>
        </div>
        <button className="cbt-submit" onClick={submit}>Submit</button>
      </header>

      <button className="cbt-nav-toggle" onClick={() => setShowMap((s) => !s)} aria-expanded={showMap}>
        {showMap ? "Hide question map" : `Question map · ${answered}/${total}${flags.length ? ` · ${flags.length} flagged` : ""}`}
      </button>

      {showMap && (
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
      )}

      <article className="cbt-question">
        <p className="cbt-kicker">Question {index + 1} of {total}{subjectName ? ` · ${subjectName}` : ""}</p>
        <h1 className="cbt-prompt"><InlineProse text={current.prompt} /></h1>
        <div className="cbt-options">
          {current.options.map((opt, i) => (
            <button
              key={i}
              className={answers[current.id] === i ? "cbt-option chosen" : "cbt-option"}
              onClick={() => choose(i)}
              aria-pressed={answers[current.id] === i}
            >
              <span className="cbt-letter">{"ABCD"[i]}</span>
              <span><InlineProse text={opt} /></span>
            </button>
          ))}
        </div>
      </article>

      <footer className="cbt-foot">
        <button className="cbt-ghost" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0}>Previous</button>
        <button className={flags.includes(current.id) ? "cbt-flag on" : "cbt-flag"} onClick={toggleFlag}>
          {flags.includes(current.id) ? "Flagged" : "Flag for later"}
        </button>
        <button className="cbt-primary" onClick={() => index === total - 1 ? submit() : go(index + 1)}>{index === total - 1 ? "Submit paper" : "Next question"}</button>
      </footer>
    </section>
  );
}
