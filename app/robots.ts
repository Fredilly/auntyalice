import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://auntyalice.school";

/**
 * Search crawlers may index the school pages and the Academy, but not the staff studio, the
 * staff API, test-only preview routes or the offline fallback page. The sitemap is advertised
 * explicitly so engines do not have to discover the Academy through links alone.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/staff", "/api/", "/learn/preview", "/offline"],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
