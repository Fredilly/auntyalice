# Google Search Console verification and sitemap submission

Everything in the code is ready; the remaining steps need the owner's Google account. No new
infrastructure or cost.

## What is already live

- `https://auntyalice.school/sitemap.xml` → 200, XML `<urlset>` with 17 URLs: 16 static (school
  pages, `/learn`, `/learn/subjects`, `/learn/exams`, `/learn/past-papers`, `/learn/waec` and the
  five WAEC subject pages) plus every published lesson. Draft previews are excluded.
- `https://auntyalice.school/robots.txt` → allows `/`, disallows `/staff`, `/api/`, `/learn/preview`,
  `/offline`, and ends with `Sitemap: https://auntyalice.school/sitemap.xml`.
- Canonical origin is `https://auntyalice.school` (not the workers.dev host); lesson and subject
  pages have individual titles, descriptions, canonicals and the 1200×630 Open Graph image.
- Optional HTML-tag verification is wired to an environment variable:
  `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token from Search Console>`. When unset, no tag is
  emitted. This is a Worker environment variable, not a new service.

## Recommended: Domain property via DNS TXT (Cloudflare, ~5 minutes)

1. Go to Search Console → **Add property** → **Domain** → enter `auntyalice.school`.
2. Copy the `google-site-verification=...` TXT value shown.
3. In Cloudflare dashboard → `auntyalice.school` → **DNS → Records → Add record**:
   - Type: `TXT`
   - Name: `@`
   - Content: the `google-site-verification=...` string
   - TTL: Auto
4. Return to Search Console → **Verify**. DNS can take a few minutes.
5. In Search Console → **Sitemaps** → enter `sitemap.xml` → **Submit**. Status should read
   "Success" with 17 discovered URLs (grows automatically as lessons are published).

## Alternative: URL-prefix property via HTML tag

1. Search Console → **Add property** → **URL prefix** → `https://auntyalice.school/`.
2. Choose **HTML tag**; copy only the `content="..."` token.
3. Set `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION=<token>` in the Worker's Variables (Cloudflare
   dashboard → Workers → `auntyalice` → Settings → Variables), then redeploy (or ask for a PR
   that sets it). Verify in Search Console.
4. Submit `sitemap.xml` as above.

## After submission — what to check

- **Pages → Indexed**: home, `/primary`, `/secondary`, `/admissions`, `/school-life`, `/contact`,
  `/learn`, subject pages, published lessons. `/learn/preview/*` and preview demo lessons should
  read "Excluded by 'noindex' tag" (expected — they are drafts).
- **URL Inspection** on `https://auntyalice.school/learn/lesson/functions-and-relations`: confirm
  "URL is indexable" and canonical matches the school domain.
- **Experience → Core Web Vitals** will populate after real traffic; our throttled measurement is
  ~1.9 s FCP at 200 KB, so expect a slow-data-mobile pass only after traffic exists.
- **Sitemaps → `sitemap.xml` → Discovered URLs** should be 17 now; after the 142 lessons are
  approved and published it will grow toward 159.
- Request indexing manually for `/learn` and the home page once to speed first crawl.

## Bing / others (optional, free)

Bing Webmaster Tools can import from Google Search Console once verified; no separate verification
is required.

## What cannot be done from the codebase

Search Console ownership is tied to the owner's Google account. No verification token is invented
or placed in the repository; the DNS TXT record or the env variable must come from the Console.
