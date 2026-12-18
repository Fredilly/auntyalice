import type { MetadataRoute } from "next";
import { listPublishedLessons } from "./lib/public-lessons.mjs";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://auntyalice.school";

const STATIC_PATHS = [
  "/",
  "/primary",
  "/secondary",
  "/admissions",
  "/school-life",
  "/contact",
  "/learn",
  "/learn/subjects",
  "/learn/exams",
  "/learn/past-papers",
  "/learn/waec",
  "/learn/waec/mathematics",
  "/learn/waec/english",
  "/learn/waec/biology",
  "/learn/waec/physics",
  "/learn/waec/chemistry",
];

/**
 * Public sitemap: the school pages, Academy entry points, subject pages and every published
 * lesson. Preview/demo lessons are deliberately omitted (they are drafts and carry noindex).
 * If the database is unavailable the static sitemap still builds.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path === "/learn" ? 0.9 : 0.6,
  }));

  let lessons: { slug: string }[] = [];
  try {
    lessons = await listPublishedLessons();
  } catch {
    lessons = [];
  }
  for (const lesson of lessons) {
    entries.push({
      url: `${SITE}/learn/lesson/${lesson.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    });
  }
  return entries;
}
