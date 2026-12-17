/**
 * Review-queue helpers: automatic exception flags, filtering and subject labels.
 * Pure functions — no database or Next imports, so they run in tests and in the browser bundle.
 */

export const FLAG_LABELS = Object.freeze({
  objectives: "Missing objectives",
  worked: "No worked example or model",
  mistakes: "Fewer than two common mistakes",
  thin: "Thin teaching content",
  "practice-count": "Not five practice questions",
  explanation: "Question explanation missing",
  options: "Duplicate or too few options",
  "answer-spread": "Answer positions skewed",
});

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function strings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((entry) => strings(entry, out));
  else if (value && typeof value === "object") Object.values(value).forEach((entry) => strings(entry, out));
  return out;
}

/**
 * Returns a list of { code, label } describing defects a reviewer should look at first.
 * An empty array means the lesson passes every automated check.
 */
export function lessonFlags(draft) {
  const flags = [];
  const add = (code) => flags.push({ code, label: FLAG_LABELS[code] });
  const blocks = Array.isArray(draft?.blocks) ? draft.blocks : [];
  const practice = blocks.find((block) => block?.type === "practice");
  const questions = Array.isArray(practice?.questions)
    ? practice.questions
    : Array.isArray(draft?.questions) ? draft.questions : [];
  const essay = blocks.find((block) => block?.type === "essay");
  const assignment = blocks.find((block) => block?.type === "assignment");

  const objectives = blocks.find((block) => block?.type === "objectives");
  if (!objectives || (objectives.items?.length ?? 0) < 2) add("objectives");
  if (!blocks.some((block) => block?.type === "worked") && !essay) add("worked");
  const mistakes = blocks.find((block) => block?.type === "mistakes");
  if (!mistakes || (mistakes.items?.length ?? 0) < 2) add("mistakes");

  const words = strings(blocks.filter((block) => block?.type !== "practice")).join(" ").split(/\s+/).filter(Boolean).length;
  if (words < 180) add("thin");

  if (questions.length !== 5 && !(assignment && questions.length === 0)) add("practice-count");

  const counts = [0, 0, 0, 0];
  for (const question of questions) {
    const options = Array.isArray(question?.options) ? question.options.map(text) : [];
    if (options.length < 3 || new Set(options).size !== options.length || options.some((option) => !option)) add("options");
    if (!text(question?.explanation)) add("explanation");
    if (Number.isInteger(question?.answer) && question.answer >= 0 && question.answer < 4) counts[question.answer] += 1;
  }
  if (questions.length && Math.max(...counts) / questions.length > 0.6) add("answer-spread");

  // Deduplicate repeated codes (one missing explanation should not produce two identical badges).
  const seen = new Set();
  return flags.filter((flag) => (seen.has(flag.code) ? false : (seen.add(flag.code), true)));
}

export const QUEUE_FILTERS = Object.freeze({
  state: ["all", "submitted", "approved"],
  flag: ["all", "clean", "flagged"],
});

export function normaliseFilters(params) {
  const raw = params && typeof params === "object" ? params : {};
  const state = QUEUE_FILTERS.state.includes(raw.state) ? raw.state : "all";
  const flag = QUEUE_FILTERS.flag.includes(raw.flag) ? raw.flag : "all";
  const subject = text(raw.subject) || "all";
  const query = text(raw.q).slice(0, 80);
  return { state, flag, subject, q: query };
}

export function filterReviewQueue(items, params) {
  const filters = normaliseFilters(params);
  const needle = filters.q.toLowerCase();
  return items.filter((item) => {
    if (filters.state !== "all" && item.state !== filters.state) return false;
    if (filters.flag === "clean" && item.flags.length > 0) return false;
    if (filters.flag === "flagged" && item.flags.length === 0) return false;
    if (filters.subject !== "all" && item.subject !== filters.subject) return false;
    if (needle && !`${item.title} ${item.summary} ${item.id}`.toLowerCase().includes(needle)) return false;
    return true;
  });
}

export function queueSummary(items) {
  return {
    total: items.length,
    submitted: items.filter((item) => item.state === "submitted").length,
    approved: items.filter((item) => item.state === "approved").length,
    flagged: items.filter((item) => item.flags.length > 0).length,
  };
}
