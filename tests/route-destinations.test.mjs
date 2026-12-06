import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// catalog.ts is TypeScript, so it cannot be imported from a node:test file. Parse the shipped
// source instead — this is the same data the router renders, and a parser that finds nothing
// fails the first assertion rather than passing vacuously.
const src = readFileSync("app/lib/catalog.ts", "utf8");
const exams = [...src.matchAll(/slug:"([a-z-]+)",name:"([^"]+)",[^\[]*subjects:\[([^\]]+)\]/g)].map((m) => ({
  slug: m[1],
  name: m[2],
  subjects: m[3].split(",").map((x) => x.trim().replace(/^"|"$/g, "")).filter(Boolean),
}));
import { resolveSubject, subjectHref, slugify } from "../app/lib/subject-aliases.mjs";

/**
 * Every card the Academy renders must lead to a page the router can resolve. The owner found a
 * 404 on /learn/waec/english because the catalogue says "English Language" and the link said
 * "english".
 */
test("every exam and subject resolves to a route", () => {
  let checked = 0;
  for (const exam of exams) {
    assert.ok(exam.subjects.length > 0, `${exam.slug} has no subjects`);
    for (const subject of exam.subjects) {
      const slug = slugify(subject);
      const resolved = resolveSubject(exam.subjects, slug);
      assert.equal(resolved, subject, `${exam.slug}/${slug} does not resolve back to ${subject}`);
      checked += 1;
    }
  }
  assert.ok(checked >= 20, `only ${checked} destinations checked — the walk is not covering the catalogue`);
});

test("the short subject ids used by lessons resolve too", () => {
  const waec = exams.find((e) => e.slug === "waec");
  for (const alias of ["english", "maths", "biology"]) {
    assert.ok(resolveSubject(waec.subjects, alias), `alias ${alias} does not resolve`);
  }
});

test("subjectHref and the resolver agree", () => {
  for (const exam of exams) {
    for (const subject of exam.subjects) {
      const href = subjectHref(exam.slug, subject);
      const tail = href.split("/").pop();
      assert.equal(resolveSubject(exam.subjects, tail), subject, `${href} resolves to something else`);
    }
  }
});
