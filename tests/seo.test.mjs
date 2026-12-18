import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(path, "utf8");

test("the default canonical origin is the school domain, not the workers.dev preview host", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /process\.env\.NEXT_PUBLIC_SITE_URL \|\| "https:\/\/auntyalice\.school"/);
  assert.doesNotMatch(layout, /auntyalice\.fredilly\.workers\.dev/);
});

test("a sitemap exists with the school pages, Academy entry points, subject pages and published lessons", () => {
  const sitemap = read("app/sitemap.ts");
  for (const path of ["/primary", "/secondary", "/admissions", "/school-life", "/learn", "/learn/subjects", "/learn/waec/mathematics", "/learn/waec/english", "/learn/waec/biology", "/learn/waec/physics", "/learn/waec/chemistry"]) {
    assert.ok(sitemap.includes(`"${path}"`), `sitemap is missing ${path}`);
  }
  assert.match(sitemap, /listPublishedLessons/);
  assert.match(sitemap, /\$\{SITE\}\/learn\/lesson\/\$\{lesson\.slug\}/);
  // Draft previews must never be advertised to crawlers.
  assert.doesNotMatch(sitemap, /preview/);
});

test("robots disallows staff, API and draft previews and advertises the sitemap", () => {
  const robots = read("app/robots.ts");
  for (const path of ["/staff", "/api/", "/learn/preview", "/offline"]) assert.ok(robots.includes(`"${path}"`), `robots is missing ${path}`);
  assert.match(robots, /sitemap: `\$\{SITE\}\/sitemap\.xml`/);
});

test("lesson and subject pages emit per-page title, description, canonical and social image", () => {
  const lesson = read("app/learn/lesson/[slug]/page.tsx");
  assert.match(lesson, /export async function generateMetadata/);
  assert.match(lesson, /title: `\$\{title\} — WAEC lesson`/);
  assert.match(lesson, /alternates: \{ canonical \}/);
  assert.match(lesson, /openGraph: \{/);
  assert.match(lesson, /images: \[\{ url: "\/media\/branding\/og-default\.jpg", width: 1200, height: 630/);
  // Preview demos stay out of search; published lessons stay indexable.
  assert.match(lesson, /approved \? \{\} : \{ robots: \{ index: false, follow: true \} \}/);

  const subject = read("app/learn/[exam]/[subject]/page.tsx");
  assert.match(subject, /export async function generateMetadata/);
  assert.match(subject, /alternates: \{ canonical \}/);
  assert.match(subject, /og-default\.jpg/);
});
