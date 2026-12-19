"use client";
import Link from "next/link";
import CellExplorer from "./cell-explorer";
import IndicesExplorer from "./indices-explorer";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import { MathBlock, MathInline, InlineProse, Prose } from "./math";
import { recordAnswers } from "../lib/progress";
import { sanitizeSvg } from "../lib/sanitize-svg.mjs";
import { IconCheck, IconTarget } from "./icons";

// The four new subject labs are lazy chunks (React.lazy + Suspense), loaded only when a lesson
// that uses one is opened. Cell and indices explorers stay statically imported: their
// pre-hydration fallback is server-rendered and the mobile accessibility gate taps it.
const loadingLab = () => <p className="lx-note">Loading the interactive lab…</p>;
const PunnettExplorer = lazy(() => import("./punnett-explorer"));
const LeverExplorer = lazy(() => import("./lever-explorer"));
const PhExplorer = lazy(() => import("./ph-explorer"));
const UnitCircleExplorer = lazy(() => import("./unit-circle-explorer"));
const MotionGraphExplorer = lazy(() => import("./motion-graph-explorer"));
const WaveExplorer = lazy(() => import("./wave-explorer"));
const LightRayExplorer = lazy(() => import("./light-ray-explorer"));
const CircuitExplorer = lazy(() => import("./circuit-explorer"));
const AtomExplorer = lazy(() => import("./atom-explorer"));
const BondExplorer = lazy(() => import("./bond-explorer"));
const EquationBalancerExplorer = lazy(() => import("./equation-balancer-explorer"));

/** One reusable lab per priority subject, shown after the section that teaches the idea. */
const SECTION_VISUALS: Record<string, { heading: string; Visual: ComponentType }> = {
  "biology-genetics": { heading: "Monohybrid crosses", Visual: PunnettExplorer },
  "physics-moments": { heading: "Principle of moments", Visual: LeverExplorer },
  "chemistry-acids": { heading: "Strength, concentration and pH", Visual: PhExplorer },
  "trigonometry-0-to-360": { heading: "The unit circle explains every sign and every graph", Visual: UnitCircleExplorer },
  "physics-motion": { heading: "Graphs of motion", Visual: MotionGraphExplorer },
  "physics-waves": { heading: "Describing a wave", Visual: WaveExplorer },
  "physics-light": { heading: "Reflection at a plane mirror", Visual: LightRayExplorer },
  "physics-current": { heading: "Series and parallel circuits", Visual: CircuitExplorer },
  "chemistry-atomic": { heading: "Protons, neutrons and electrons", Visual: AtomExplorer },
  "chemistry-bonding": { heading: "Ionic bonding: transfer of electrons", Visual: BondExplorer },
  "chemistry-equations": { heading: "Writing balanced equations", Visual: EquationBalancerExplorer },
};

export type Block =
  | { type: "objectives"; items: string[] }
  | { type: "section"; heading: string; paras?: string[]; math?: string; note?: string }
  | { type: "worked"; title: string; steps: { text?: string; math?: string }[]; answer?: string }
  | { type: "mistakes"; items: { wrong: string; why: string; right: string }[] }
  | { type: "demo"; kind: "cell-parts" | "indices"; caption?: string }
  | { type: "figure"; svg: string; caption?: string }
  | { type: "practice"; questions: { id: string; prompt: string; options: string[]; answer: number; explanation: string }[] }
  | { type: "essay"; title: string; prompt: string; paragraphs: { text: string; note: string }[]; wordCount?: number }
  | { type: "rubric"; title?: string; criteria: { name: string; weight: string; looks: string; weak: string; strong: string }[] }
  | { type: "assignment"; task: string; guidance: string[]; model: { heading: string; text: string }[] }
  | { type: "audio"; src: string; mp3?: string; label: string; note?: string; transcript?: string };

export default function LessonExperience({ slug, blocks, preview = false, nextLesson = null, subjectHref }: {
  slug: string; blocks: Block[]; preview?: boolean;
  nextLesson?: { slug: string; title: string } | null; subjectHref?: string;
}) {
  const practice = useMemo(
    () => blocks.find((b): b is Extract<Block, { type: "practice" }> => b.type === "practice"),
    [blocks],
  );

  const [interactive, setInteractive] = useState(false);
  useEffect(() => setInteractive(true), []);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [results, setResults] = useState<{ id: string; correct: boolean }[]>([]);
  const [revealed, setRevealed] = useState<Record<number, number>>({});

  const promptRef = useRef<HTMLDivElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const navigationPending = useRef(false);
  useEffect(() => {
    if (chosen !== null) feedbackRef.current?.scrollIntoView({ block: "nearest", behavior: "auto" });
  }, [chosen]);
  useEffect(() => {
    if (!navigationPending.current) return;
    navigationPending.current = false;
    promptRef.current?.focus({ preventScroll: true });
    promptRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }, [index]);
  const q = practice?.questions[index];
  const done = results.length;
  const correct = results.filter((r) => r.correct).length;

  function answer(option: number) {
    if (chosen !== null || !q) return;
    setChosen(option);
    const record = { id: q.id, correct: option === q.answer };
    const next = [...results, record];
    setResults(next);
    if (!preview && next.length === practice!.questions.length) recordAnswers(slug, next);
  }

  function advance() {
    if (!practice || chosen === null) return;
    navigationPending.current = true;
    if (index + 1 >= practice.questions.length) {
      setIndex(practice.questions.length);
      setChosen(null);
      return;
    }
    setIndex((n) => n + 1);
    setChosen(null);
  }

  return (
    <div className="lx">
      {blocks.map((block, i) => {
        if (block.type === "objectives") {
          return (
            <section className="lx-objectives" key={i} aria-labelledby="objectives-heading">
              <p className="lx-eyebrow" id="objectives-heading">
                <IconTarget className="lx-ico" /> By the end of this lesson you can
              </p>
              <ul>
                {block.items.map((item) => (
                  <li key={item}>
                    <span className="lx-dot" aria-hidden="true" />
                    <Prose text={item} />
                  </li>
                ))}
              </ul>
            </section>
          );
        }

        if (block.type === "section") {
          const mapped = SECTION_VISUALS[slug];
          const Visual = mapped && block.heading === mapped.heading ? mapped.Visual : null;
          return (
            <section className="lx-section" key={i}>
              <h2><InlineProse text={block.heading} /></h2>
              {block.paras?.map((p) => <Prose key={p} text={p} />)}
              {block.math ? <MathBlock tex={block.math} /> : null}
              {block.note ? <Prose className="lx-note" text={block.note} /> : null}
              {slug === "laws-of-indices" && block.heading === "The five laws" && !blocks.some(b => b.type === "demo" && b.kind === "indices") && <IndicesExplorer />}
              {Visual ? <Suspense fallback={loadingLab()}><Visual /></Suspense> : null}
            </section>
          );
        }

        if (block.type === "worked") {
          const shown = revealed[i] ?? 0;
          return (
            <section className="lx-worked" key={i} aria-label={block.title}>
              <p className="lx-eyebrow">WORKED EXAMPLE</p>
              <h3 className="lx-worked-title"><Prose text={block.title} /></h3>
              <ol className="lx-steps">
                {block.steps.slice(0, shown).map((step, si) => (
                  <li key={si}>
                    {step.text ? <Prose text={step.text} /> : null}
                    {step.math ? <MathBlock tex={step.math} /> : null}
                  </li>
                ))}
              </ol>
              {shown < block.steps.length ? (
                <button className="lx-reveal" onClick={() => setRevealed((r) => ({ ...r, [i]: shown + 1 }))}>
                  {shown === 0 ? "Show me step 1" : `Show step ${shown + 1} of ${block.steps.length}`}
                </button>
              ) : block.answer ? (
                <Prose className="lx-answer" text={block.answer} />
              ) : null}
            </section>
          );
        }

        if (block.type === "demo" && block.kind === "indices") return <IndicesExplorer key={i} />;

        if (block.type === "demo" && block.kind === "cell-parts") {
          return <CellExplorer key={i} />;
        }

        if (block.type === "essay") {
          return (
            <section className="lx-essay" key={i} aria-label={block.title}>
              <h2><InlineProse text={block.title} /></h2>
              <Prose className="lx-essay-prompt" text={block.prompt} />
              {block.paragraphs.map((para, n) => (
                <article className="lx-essay-para" key={n}>
                  <div className="lx-essay-body"><Prose text={para.text} /></div>
                  <aside className="lx-essay-note">
                    <span className="lx-essay-tag">{n === 0 ? "Opening" : n === block.paragraphs.length - 1 ? "Conclusion" : "Paragraph " + n}</span>
                    <Prose text={para.note} />
                  </aside>
                </article>
              ))}
              {block.wordCount ? <p className="lx-essay-meta">Model length: about {block.wordCount} words. Candidates write 450 or more.</p> : null}
            </section>
          );
        }

        if (block.type === "rubric") {
          return (
            <section className="lx-rubric" key={i}>
              <h2>{block.title ?? "How this is marked"}</h2>
              <div className="lx-rubric-grid">
                {block.criteria.map((c) => (
                  <article className="lx-rubric-row" key={c.name}>
                    <h3><InlineProse text={c.name} /> <span className="lx-rubric-weight">{c.weight}</span></h3>
                    <p><strong>Examiner looks for:</strong> <InlineProse text={c.looks} /></p>
                    <p className="lx-rubric-weak"><strong>Weak:</strong> <InlineProse text={c.weak} /></p>
                    <p className="lx-rubric-strong"><strong>Strong:</strong> <InlineProse text={c.strong} /></p>
                  </article>
                ))}
              </div>
            </section>
          );
        }

        if (block.type === "assignment") {
          return (
            <section className="lx-assignment" key={i}>
              <h2>Your turn</h2>
              <Prose className="lx-task" text={block.task} />
              <ul className="lx-guidance">{block.guidance.map((g) => <li key={g}><InlineProse text={g} /></li>)}</ul>
              <details className="lx-model">
                <summary>Show a model response once you have written yours</summary>
                {block.model.map((m) => (
                  <div key={m.heading}>
                    <h3><InlineProse text={m.heading} /></h3>
                    <Prose text={m.text} />
                  </div>
                ))}
              </details>
            </section>
          );
        }

        if (block.type === "audio") {
          return (
            <figure className="lx-audio" key={i}>
              {/* preload="none": the clip is fetched only when the learner presses play, so a
                  lesson does not pull half a megabyte of audio nobody asked to hear. */}
              <figcaption>
                <strong><InlineProse text={block.label} /></strong>
                {block.note ? <Prose className="lx-audio-note" text={block.note} /> : null}
              </figcaption>
              <audio controls preload="none" aria-label={block.label}>
                <source src={block.src} type="audio/ogg; codecs=opus" />
                {block.mp3 ? <source src={block.mp3} type="audio/mpeg" /> : null}
                An audio element is required to hear this clip.
              </audio>
              {block.transcript ? (
                <details className="lx-audio-transcript">
                  <summary>What this clip is</summary>
                  <Prose text={block.transcript} />
                </details>
              ) : null}
            </figure>
          );
        }

        if (block.type === "figure") {
          return (
            <figure className="lx-figure" key={i}>
              {/* isolated like the staff view: a data: SVG inside an <img> cannot run
                  scripts, and the sanitiser still closes the door on unsafe attributes */}
              <img
                className="lx-figure-art"
                alt={block.caption ?? "Lesson diagram"}
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizeSvg(block.svg))}`}
                style={{ maxWidth: "100%", height: "auto" }}
              />
              {block.caption ? <figcaption><InlineProse text={block.caption} /></figcaption> : null}
            </figure>
          );
        }

        if (block.type === "mistakes") {
          return (
            <section className="lx-mistakes" key={i}>
              <h2>Common mistakes</h2>
              {block.items.map((m) => (
                <article className="lx-mistake" key={m.wrong}>
                  <div className="lx-wrong"><span>✗</span> <Prose text={m.wrong} /></div>
                  <Prose className="lx-why" text={m.why} />
                  <div className="lx-right"><span>✓</span> <Prose text={m.right} /></div>
                </article>
              ))}
            </section>
          );
        }

        return null;
      })}

      {practice && (
        <section className="lx-practice" data-interactive-ready={interactive ? "true" : "false"} aria-labelledby="practice-heading">
          <div className="lx-practice-head">
            <h2 id="practice-heading">Practise</h2>
            <span className="lx-count">
              {index < practice.questions.length ? `${index + 1} / ${practice.questions.length}` : `${correct} / ${practice.questions.length} correct`}
            </span>
          </div>

          {!interactive ? (
            <div className="quiz-fallback"><p>While interactive practice loads, you can check your understanding using the expandable answers below. These checks do not record scores.</p>
              {practice.questions.map((question, number) => <article key={question.id}><Prose text={`${number + 1}. ${question.prompt}`} /><ol type="A">{question.options.map((option, i) => <li key={i}><InlineProse text={option} /></li>)}</ol><details><summary>Show answer and explanation</summary><p><InlineProse text={question.options[question.answer]} /></p><Prose text={question.explanation} /></details></article>)}
            </div>
          ) : q ? (
            <>
              <div ref={promptRef} tabIndex={-1} className="quiz-focus"><Prose className="lx-prompt" text={q.prompt} /></div>
              <div className="lx-options">
                {q.options.map((option, oi) => {
                  const state =
                    chosen === null ? "" : oi === q.answer ? " correct" : oi === chosen ? " incorrect" : "";
                  return (
                    <button key={oi} className={`lx-option${state}`} type="button" onClick={() => answer(oi)} disabled={chosen !== null} aria-pressed={chosen === oi}>
                      <span className="lx-key">{"ABCDE"[oi]}</span>
                      <InlineProse className="lx-option-copy" text={option} />
                    </button>
                  );
                })}
              </div>

              {chosen !== null && (
                <div ref={feedbackRef} role="status" className={chosen === q.answer ? "lx-feedback right" : "lx-feedback wrong"}>
                  <p className="lx-verdict">{chosen === q.answer ? "Correct" : "Not quite"}</p>
                  <Prose text={q.explanation} />

                </div>
              )}
              <div className="quiz-actions"><button type="button" className="lx-next" disabled={chosen === null} onClick={advance}>{index + 1 >= practice.questions.length ? "See results" : "Next question"}</button><span className="quiz-action-hint">{chosen === null ? "Choose an answer to continue" : "Answer recorded"}</span></div>
            </>
          ) : (
            <div className="lx-done quiz-focus" ref={promptRef} tabIndex={-1}>
              <p className="lx-done-score">{correct} of {practice.questions.length} correct</p>
              <p className="lx-note">
                {preview ? "Draft practice complete. Results are not saved to your learning progress." : correct === practice.questions.length
                  ? "Clean. Try the topic in a timed mock."
                  : "Re-run this practice until it is clean, then try a timed mock."}
              </p>
              <div className="lx-done-actions">
                <button className="lx-next" onClick={() => { navigationPending.current = true; setIndex(0); setChosen(null); setResults([]); }}>Practise again</button>
                <Link className="lx-link" href={preview ? "/learn/preview" : "/learn/mock"}>{preview ? "Other previews" : "Timed mock"}</Link>
                {subjectHref && <Link className="lx-link" href={subjectHref}>Subject overview</Link>}
              </div>
              {nextLesson && (
                <p className="lx-next-lesson">
                  <Link className="lx-next" href={`/learn/lesson/${nextLesson.slug}`}>Next lesson: {nextLesson.title}</Link>
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}