"use client";

import { useState } from "react";
import type { LessonBlock } from "../../../lib/staff-workspace.mjs";

/**
 * Structured lesson authoring. Teachers add, edit, reorder and remove blocks; nothing here
 * exposes raw JSON. Empty blocks are flagged on the field itself rather than silently
 * dropped, so an incomplete block is visible before a save is attempted.
 */
const TYPES: { type: LessonBlock["type"]; label: string; hint: string }[] = [
  { type: "objectives", label: "Learning objectives", hint: "What the student can do afterwards" },
  { type: "section", label: "Explanation", hint: "A heading and one or more paragraphs" },
  { type: "figure", label: "Diagram", hint: "SVG markup and a caption" },
  { type: "worked", label: "Worked example", hint: "Steps, then the answer" },
  { type: "mistakes", label: "Common mistakes", hint: "Wrong idea, why it fails, what to write" },
];

const empty = (type: LessonBlock["type"]): LessonBlock => {
  switch (type) {
    case "objectives": return { type, items: [""] };
    case "section": return { type, heading: "", paras: [""] };
    case "figure": return { type, svg: "", caption: "" };
    case "worked": return { type, title: "", steps: [{ text: "", math: "" }], answer: "" };
    case "mistakes": return { type, items: [{ wrong: "", why: "", right: "" }] };
    default: return { type, heading: "", paras: [""] };
  }
};

/** Per-type required fields — the same rules the reviewer will judge against. */
export function blockProblems(block: LessonBlock): string[] {
  const problems: string[] = [];
  const text = (v: unknown) => typeof v === "string" ? v.trim() : "";
  if (block.type === "objectives") {
    const items = (block.items ?? []).map(text).filter(Boolean);
    if (!items.length) problems.push("Add at least one objective.");
  }
  if (block.type === "section") {
    if (!text(block.heading)) problems.push("Give the section a heading.");
    if (!(block.paras ?? []).map(text).filter(Boolean).length) problems.push("Write at least one paragraph.");
  }
  if (block.type === "figure") {
    if (!text(block.svg)) problems.push("Paste the diagram SVG.");
    if (!text(block.caption)) problems.push("Add a caption describing the diagram.");
  }
  if (block.type === "worked") {
    if (!text(block.title)) problems.push("Give the worked example a title.");
    if (!((block.steps ?? []) as { text?: string }[]).some((s) => text(s.text))) problems.push("Add at least one step.");
    if (!text(block.answer)) problems.push("State the answer.");
  }
  if (block.type === "mistakes") {
    const items = (block.items ?? []) as { wrong?: string; why?: string; right?: string }[];
    if (!items.length) problems.push("Add at least one common mistake.");
    else if (items.some((i) => !text(i.wrong) || !text(i.why) || !text(i.right))) {
      problems.push("Each mistake needs the wrong idea, why it fails, and what to write instead.");
    }
  }
  return problems;
}

export default function BlocksEditor({ blocks, setBlocks, editable }: {
  blocks: LessonBlock[];
  setBlocks: (next: LessonBlock[]) => void;
  editable: boolean;
}) {
  const [open, setOpen] = useState<number | null>(blocks.length ? 0 : null);

  const update = (index: number, patch: Partial<LessonBlock>) =>
    setBlocks(blocks.map((b, i) => (i === index ? { ...b, ...patch } as LessonBlock : b)));

  const move = (index: number, delta: number) => {
    const next = [...blocks];
    const target = index + delta;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setBlocks(next);
    setOpen(target);
  };

  return (
    <section className="staff-panel">
      <h2>Lesson content</h2>
      <p className="muted">
        {blocks.length === 0
          ? "No content blocks yet. Add objectives first, then explanation, a diagram if it helps, a worked example and the mistakes students make."
          : `${blocks.length} block${blocks.length === 1 ? "" : "s"}. Students read these in order.`}
      </p>

      <ol className="blocks-list">
        {blocks.map((block, index) => {
          const problems = blockProblems(block);
          return (
            <li key={index} className={problems.length ? "block has-problems" : "block"}>
              <div className="block-head">
                <button type="button" className="block-title" onClick={() => setOpen(open === index ? null : index)}>
                  {index + 1}. {TYPES.find((t) => t.type === block.type)?.label ?? block.type}
                  {problems.length ? <span className="block-warn"> · needs attention</span> : null}
                </button>
                {editable && (
                  <span className="block-tools">
                    <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Move up">↑</button>
                    <button type="button" onClick={() => move(index, 1)} disabled={index === blocks.length - 1} aria-label="Move down">↓</button>
                    <button type="button" onClick={() => setBlocks(blocks.filter((_, i) => i !== index))} aria-label="Remove block">✕</button>
                  </span>
                )}
              </div>

              {open === index && (
                <div className="block-body">
                  {block.type === "objectives" && (
                    <label>
                      Objectives, one per line
                      <textarea rows={4} disabled={!editable} value={(block.items ?? []).join("\n")}
                        onChange={(e) => update(index, { items: e.target.value.split("\n") })} />
                    </label>
                  )}

                  {block.type === "section" && (
                    <>
                      <label>Heading
                        <input disabled={!editable} value={block.heading ?? ""} onChange={(e) => update(index, { heading: e.target.value })} />
                      </label>
                      <label>Paragraphs, one per blank line
                        <textarea rows={5} disabled={!editable} value={(block.paras ?? []).join("\n\n")}
                          onChange={(e) => update(index, { paras: e.target.value.split("\n\n") })} />
                      </label>
                    </>
                  )}

                  {block.type === "figure" && (
                    <>
                      <label>SVG markup
                        <textarea rows={5} disabled={!editable} value={block.svg ?? ""} onChange={(e) => update(index, { svg: e.target.value })} />
                      </label>
                      <label>Caption
                        <input disabled={!editable} value={block.caption ?? ""} onChange={(e) => update(index, { caption: e.target.value })} />
                      </label>
                    </>
                  )}

                  {block.type === "worked" && (
                    <>
                      <label>Title
                        <input disabled={!editable} value={block.title ?? ""} onChange={(e) => update(index, { title: e.target.value })} />
                      </label>
                      <label>Steps, one per line
                        <textarea rows={4} disabled={!editable}
                          value={((block.steps ?? []) as { text?: string }[]).map((s) => s.text ?? "").join("\n")}
                          onChange={(e) => update(index, { steps: e.target.value.split("\n").map((text) => ({ text })) })} />
                      </label>
                      <label>Answer
                        <input disabled={!editable} value={block.answer ?? ""} onChange={(e) => update(index, { answer: e.target.value })} />
                      </label>
                    </>
                  )}

                  {block.type === "mistakes" && (
                    <div className="mistake-list">
                      {((block.items ?? []) as { wrong?: string; why?: string; right?: string }[]).map((item, m) => (
                        <fieldset key={m} className="mistake-item">
                          <legend>Mistake {m + 1}</legend>
                          <label>The wrong idea
                            <input disabled={!editable} value={item.wrong ?? ""}
                              onChange={(e) => {
                                const items = [...((block.items ?? []) as object[])];
                                items[m] = { ...item, wrong: e.target.value };
                                update(index, { items });
                              }} />
                          </label>
                          <label>Why it fails
                            <input disabled={!editable} value={item.why ?? ""}
                              onChange={(e) => {
                                const items = [...((block.items ?? []) as object[])];
                                items[m] = { ...item, why: e.target.value };
                                update(index, { items });
                              }} />
                          </label>
                          <label>What to write instead
                            <input disabled={!editable} value={item.right ?? ""}
                              onChange={(e) => {
                                const items = [...((block.items ?? []) as object[])];
                                items[m] = { ...item, right: e.target.value };
                                update(index, { items });
                              }} />
                          </label>
                          {editable && (
                            <button type="button" className="staff-secondary"
                              onClick={() => update(index, { items: ((block.items ?? []) as object[]).filter((_, i) => i !== m) })}>
                              Remove mistake
                            </button>
                          )}
                        </fieldset>
                      ))}
                      {editable && (
                        <button type="button" className="staff-secondary"
                          onClick={() => update(index, { items: [...((block.items ?? []) as object[]), { wrong: "", why: "", right: "" }] })}>
                          + Add mistake
                        </button>
                      )}
                    </div>
                  )}

                  {problems.length > 0 && (
                    <ul className="block-problems">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {editable && (
        <div className="block-add">
          {TYPES.map((t) => (
            <button key={t.type} type="button" className="staff-secondary" title={t.hint}
              onClick={() => { const next = [...blocks, empty(t.type)]; setBlocks(next); setOpen(next.length - 1); }}>
              + {t.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
