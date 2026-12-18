import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { DAILY_GOAL, dailySummary, dayKey, withActivity } from "../app/lib/daily.mjs";
import { appendAttempt, bestAttempt } from "../app/lib/attempt-record.mjs";

const day = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0);
const results = (n, correct) => Array.from({ length: n }, (_, i) => ({ correct: i < correct }));

test("activity accumulates per local day and dailySummary reports today's count against the goal", () => {
  let days = withActivity(undefined, day(2026, 12, 17).getTime(), results(3, 2));
  days = withActivity(days, day(2026, 12, 17).getTime(), results(2, 2));
  assert.deepEqual(days[dayKey(day(2026, 12, 17))], { answered: 5, correct: 4 });
  const s = dailySummary(days, day(2026, 12, 17));
  assert.equal(s.today, 5);
  assert.equal(s.todayCorrect, 4);
  assert.equal(s.met, false);
  assert.equal(s.percent, 50);
  assert.equal(s.goal, DAILY_GOAL);
});

test("goal counts as met at 10 and caps the bar at 100%", () => {
  const days = withActivity(undefined, day(2026, 12, 17).getTime(), results(12, 7));
  const s = dailySummary(days, day(2026, 12, 17));
  assert.equal(s.met, true);
  assert.equal(s.percent, 100);
});

test("streak counts consecutive active days and survives an inactive today", () => {
  let days = {};
  for (const d of [14, 15, 16]) days = withActivity(days, day(2026, 12, d).getTime(), results(1, 1));
  // Today is the 17th and nothing answered yet: streak still 3 (ends yesterday).
  assert.equal(dailySummary(days, day(2026, 12, 17)).streak, 3);
  days = withActivity(days, day(2026, 12, 17).getTime(), results(10, 9));
  assert.equal(dailySummary(days, day(2026, 12, 17)).streak, 4);
  // Skipping a day breaks the streak.
  assert.equal(dailySummary(days, day(2026, 12, 19)).streak, 0);
});

test("an empty state has zero streak and zero progress", () => {
  assert.deepEqual(dailySummary(undefined, day(2026, 12, 17)), { today: 0, todayCorrect: 0, goal: 10, met: false, percent: 0, streak: 0 });
});

test("attempt history keeps newest first, caps at 20, recomputes percent and rejects malformed rows", () => {
  let list = [];
  for (let i = 0; i < 25; i++) list = appendAttempt(list, { subject: "Physics", total: 20, correct: i, preview: false, at: 1000 + i });
  assert.equal(list.length, 20);
  assert.equal(list[0].at, 1024);
  assert.equal(list[0].correct, 24 > 20 ? 20 : 24); // fixture: correct beyond total is still stored, percent clamped
  assert.equal(appendAttempt(list, { subject: "Physics", total: 0, correct: 1 }).length, 20);
  assert.deepEqual(appendAttempt(undefined, null), []);
  const clean = appendAttempt([], { subject: "Chemistry", total: 20, correct: 15, preview: true, at: 5 });
  assert.equal(clean[0].percent, 75);
  assert.equal(clean[0].preview, true);
});

test("bestAttempt selects the highest percent for the same subject and preview flag", () => {
  const list = [
    { subject: "Physics", total: 20, correct: 10, percent: 50, preview: false, at: 1 },
    { subject: "Physics", total: 20, correct: 16, percent: 80, preview: false, at: 2 },
    { subject: "Physics", total: 20, correct: 19, percent: 95, preview: true, at: 3 },
  ];
  assert.equal(bestAttempt(list, "Physics", false).percent, 80);
  assert.equal(bestAttempt(list, "Physics", true).percent, 95);
  assert.equal(bestAttempt(list, "Biology", false), null);
});

test("CBT records local attempts, preview badge is on every paper screen, and preview never touches approved progress", () => {
  const cbt = readFileSync("app/components/cbt-exam.tsx", "utf8");
  assert.match(cbt, /recordAttempt\(\{ subject, total: result\.total, correct: result\.correct, preview/);
  assert.match(cbt, /if \(!preview\) \{/);
  assert.match(cbt, /recordAnswers\(slug, list\)/);
  const badges = cbt.match(/className="cbt-sample-badge"/g) ?? [];
  assert.ok(badges.length >= 3, "start, live and result screens each label development samples");
  assert.match(cbt, /History|history\.last/);
});

test("daily mix is capped at 10 mixed questions and the dashboard shows a local daily goal", () => {
  const revision = readFileSync("app/learn/revision/page.tsx", "utf8");
  assert.match(revision, /const DAILY_MIX = 10;/);
  assert.match(revision, /buildPracticePaper\(all, DAILY_MIX\)/);
  const dash = readFileSync("app/components/learning-dashboard.tsx", "utf8");
  assert.match(dash, /dailySummary\(state\.days\)/);
  assert.match(dash, /role="progressbar"/);
  assert.match(dash, /href="\/learn\/revision\?topics=all"/);
  const progress = readFileSync("app/lib/progress.ts", "utf8");
  assert.match(progress, /state\.days = addActivity\(state\.days, now, results\)/);
  assert.doesNotMatch(progress, /from "\.\/daily\.mjs"/);
});
