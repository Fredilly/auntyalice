"use client";

import { MathBlock, InlineProse, Prose } from "../../../components/math";
import { sanitizeSvg } from "../../../lib/sanitize-svg.mjs";
import type { LessonBlock } from "../../../lib/staff-workspace.mjs";

/**
 * Student preview. It uses the same primitives the published lesson pages use — Prose for
 * text and inline maths, MathBlock for display maths, and the figure sanitiser — so what a
 * teacher sees here is what a student gets, not a second rendering path that can drift.
 */
export default function BlocksPreview({ blocks }: { blocks: LessonBlock[] }) {
  if (!blocks.length) {
    return <p className="muted">Add a block to see the student view.</p>;
  }

  return (
    <div className="lesson-preview">
      {blocks.map((block, index) => {
        if (block.type === "objectives") {
          const items = (block.items ?? []).filter(Boolean) as string[];
          if (!items.length) return null;
          return (
            <section key={index} className="lx-objectives">
              <h2>By the end you can</h2>
              <ul>{items.map((item, i) => <li key={i}><Prose text={item} /></li>)}</ul>
            </section>
          );
        }
        if (block.type === "section") {
          return (
            <section key={index} className="lx-section">
              {block.heading ? <h2>{block.heading}</h2> : null}
              {(block.paras ?? []).filter(Boolean).map((p, i) => <Prose key={i} text={p} />)}
              {block.math ? <MathBlock tex={block.math} /> : null}
              {block.note ? <Prose className="lx-note" text={block.note} /> : null}
            </section>
          );
        }
        if (block.type === "figure") {
          return (
            <figure key={index} className="lx-figure">
              <img className="lx-figure-art" alt={block.caption ?? "Lesson diagram"}
                src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitizeSvg(block.svg ?? ""))}`}
                style={{ maxWidth: "100%", height: "auto" }} />
              {block.caption ? <figcaption><InlineProse text={block.caption} /></figcaption> : null}
            </figure>
          );
        }
        if (block.type === "worked") {
          return (
            <section key={index} className="lx-worked">
              <h3>{block.title ?? "Worked example"}</h3>
              <ol>{((block.steps ?? []) as { text?: string; math?: string }[]).map((step, i) => (
                <li key={i}>{step.text ? <Prose text={step.text} /> : null}{step.math ? <MathBlock tex={step.math} /> : null}</li>
              ))}</ol>
              {block.answer ? <Prose className="lx-answer" text={block.answer} /> : null}
            </section>
          );
        }
        if (block.type === "mistakes") {
          const items = (block.items ?? []) as { wrong?: string; why?: string; right?: string }[];
          return (
            <section key={index} className="lx-section">
              <h2>Common mistakes</h2>
              {items.map((m, i) => (
                <article key={i} className="lx-mistake">
                  <p><strong>Incorrect:</strong> <Prose text={m.wrong ?? ""} /></p>
                  <p><strong>Why:</strong> <Prose text={m.why ?? ""} /></p>
                  <p><strong>Write:</strong> <Prose text={m.right ?? ""} /></p>
                </article>
              ))}
            </section>
          );
        }
        return null;
      })}
    </div>
  );
}