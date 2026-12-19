import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, existsSync, readdirSync } from "node:fs";

const read = (p) => readFileSync(p, "utf8");

test("pilot kit is built from approved content and carries no pupil identity fields", () => {
  const dir = "reports/pilot";
  const files = readdirSync(dir);
  for (const f of ["01-student-pre-test.pdf", "02-student-post-test.pdf", "03-teacher-answer-key.pdf", "04-student-exit-ticket.pdf", "05-bug-report-form.pdf", "06-teacher-guide.pdf", "07-code-roster.pdf"]) {
    assert.ok(files.includes(f), `${f} missing`);
  }
  const guide = read(`${dir}/06-teacher-guide.html`);
  assert.match(guide, /functions-and-relations/);
  assert.match(guide, /anonymous code/i);
  assert.match(guide, /No names, phone numbers, emails/i);
  const html = read(`${dir}/01-student-pre-test.html`);
  assert.equal((html.match(/class="q"/g) || []).length, 5, "pre-test must use the 5 approved items");
  assert.doesNotMatch(html, /type="email"|type="tel"/);
});

test("oral delivery workflow has a 22-file manifest template with named sign-off pending", () => {
  const csv = read("reports/oral-delivery/recording-manifest.csv").trim().split("\n");
  assert.equal(csv.length, 23, "header + 22 files");
  assert.match(csv[0], /recordedBy/);
  assert.match(csv[0], /reviewer/);
  assert.match(csv[0], /decision/);
  assert.ok(csv.slice(1).every((line) => line.includes('"PENDING"')), "every file must stay PENDING until a named reviewer signs");
  assert.ok(existsSync("scripts/check-oral-delivery.mjs"));
  assert.ok(existsSync("reports/oral-delivery/teacher-recording-batch1.pdf"));
});

test("lesson sharing and canonical consolidation point at the school domain and the WAEC hub", () => {
  const lesson = read("app/learn/lesson/[slug]/page.tsx");
  assert.match(lesson, /https:\/\/wa\.me\/\?text=/);
  assert.match(lesson, /auntyalice\.school\/learn\/lesson\/\$\{slug\}/);
  assert.match(lesson, /subjectHref=\{subjectId \? `\/learn\/waec\/\$\{subjectId\}`/);
  const examSubject = read("app/learn/[exam]/[subject]/page.tsx");
  assert.match(examSubject, /const canonical = `\/learn\/waec\/\$\{slugify\(s\)\}`/);
  const subjectPage = read("app/learn/subject/[subject]/page.tsx");
  assert.match(subjectPage, /alternates: \{ canonical \}/);
  assert.match(subjectPage, /\/learn\/waec\/\$\{subject\}/);
});
