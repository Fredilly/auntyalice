/**
 * Post-deploy production verification. Read-only: fetches the live site and records what is
 * actually served. Never assumes a green CI run equals a deployed release.
 *
 *   BASE=https://auntyalice.school node scripts/verify-release.mjs
 * Writes reports/production-verification.json and prints a short summary.
 */
import { mkdirSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE || "https://auntyalice.school";
const PUBLISHED = (process.env.PUBLISHED || "functions-and-relations").split(",");
const LABS = ["biology-genetics", "physics-moments", "chemistry-acids", "trigonometry-0-to-360"];
const NEW_LABS = ["physics-motion", "physics-waves", "physics-light", "physics-current", "chemistry-atomic", "chemistry-bonding", "chemistry-equations"];

const status = async (path) => {
  const res = await fetch(BASE + path, { redirect: "manual" });
  return { path, status: res.status };
};
const body = async (path) => (await fetch(BASE + path)).text();
const meta = (html, re) => (html.match(re) || [])[1] ?? null;

const checks = {
  routes: await Promise.all([...PUBLISHED.map((s) => `/learn/lesson/${s}`), ...LABS.map((s) => `/learn/lesson/${s}`), ...NEW_LABS.map((s) => `/learn/lesson/${s}`),
    "/learn", "/learn/subjects", "/learn/subject/mathematics", "/learn/waec/mathematics", "/learn/neco/mathematics", "/learn/jamb/mathematics", "/sitemap.xml", "/robots.txt"].map(status)),
};

const lessonHtml = await body(`/learn/lesson/${PUBLISHED[0]}`);
checks.publishedLesson = {
  slug: PUBLISHED[0],
  title: meta(lessonHtml, /<title>([^<]+)<\/title>/),
  canonical: meta(lessonHtml, /<link rel="canonical" href="([^"]+)"/),
  robots: meta(lessonHtml, /<meta name="robots" content="([^"]+)"/),
  ogImage: meta(lessonHtml, /<meta property="og:image" content="([^"]+)"/),
  whatsappShare: /https:\/\/wa\.me\/\?text=/.test(lessonHtml),
  subjectLink: /href="\/learn\/waec\/[a-z]+"/.test(lessonHtml),
};

const sitemap = await body("/sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
checks.sitemap = {
  urls: locs.length,
  lessons: locs.filter((u) => u.includes("/learn/lesson/")),
  hasPreview: locs.some((u) => u.includes("/preview")),
};
checks.robotsTxt = (await body("/robots.txt")).split("\n").filter(Boolean);

// Canonical consolidation: the subject hub is /learn/waec/<subject>; NECO/JAMB subject pages
// and /learn/subject/<subject> point at it.
const neco = await body("/learn/neco/mathematics");
const subjectPage = await body("/learn/subject/mathematics");
checks.canonicalConsolidation = {
  necoMathematics: meta(neco, /<link rel="canonical" href="([^"]+)"/),
  subjectPageMathematics: meta(subjectPage, /<link rel="canonical" href="([^"]+)"/),
};

checks.generatedAt = new Date().toISOString();
checks.base = BASE;
mkdirSync("reports", { recursive: true });
writeFileSync("reports/production-verification.json", JSON.stringify(checks, null, 2));
console.log(JSON.stringify(checks, null, 2));
