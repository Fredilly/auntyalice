import Link from "next/link";
import { listLearningLessons } from "../../lib/public-lessons.mjs";
import { readQuery, matchLessons } from "../../lib/lesson-search.mjs";

export const dynamic = "force-dynamic";

export const metadata = { title: "Search lessons · Alice Academy" };

type Lesson = { slug: string; title?: string; preview?: boolean; summary?: string; examTracks?: string[] };

/**
 * Server-rendered lesson search. No client JavaScript, so it works on a slow connection and
 * in a browser that has never loaded the app before — a student who remembers "sine rule"
 * or "ratio" can find the lesson instead of scrolling.
 */
export default async function SearchPage({ searchParams }: { searchParams?: Promise<Record<string, string | string[] | undefined>> }) {
  const params = (await searchParams) ?? {};
  const query = readQuery(params.q);

  // A database failure is not an empty curriculum: say so, or a student concludes the
  // lesson does not exist and stops looking.
  let lessons: Lesson[] = [];
  let failed = false;
  try {
    lessons = (await listLearningLessons()) as Lesson[];
  } catch {
    failed = true;
  }

  const matches = matchLessons(lessons, query) as Lesson[];

  return (
    <section className="page-intro">
      <p className="eyebrow">Alice Academy</p>
      <h1>Find a lesson</h1>
      <p>Search by topic, for example <em>ratio</em>, <em>sine rule</em> or <em>probability</em>.</p>

      <form action="/learn/search" method="get" role="search" style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <label htmlFor="q" style={{ position: "absolute", left: -9999 }}>Search lessons</label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={query}
          placeholder="Search lessons"
          autoComplete="off"
          style={{ flex: 1, minHeight: 48, padding: "12px 14px", borderRadius: 12, border: "1px solid #CFD8DC", font: "inherit" }}
        />
        <button type="submit" style={{ minHeight: 48, padding: "0 18px", borderRadius: 12, background: "#0F7B6C", color: "#fff", border: 0, font: "inherit" }}>
          Search
        </button>
      </form>

      {failed && (
        <p role="alert" style={{ marginTop: 16, padding: 14, borderRadius: 12, background: "#FFF1E6", border: "1px solid #FF6B2C" }}>
          Search is unavailable right now — not because nothing matched. Try again in a moment.
        </p>
      )}

      <p className="muted" style={{ marginTop: 16 }}>
        {failed ? "\u00a0" : query
          ? `${matches.length} lesson${matches.length === 1 ? "" : "s"} matching “${query}”`
          : `${lessons.length} lessons available`}
      </p>

      <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: 10, marginTop: 12 }}>
        {matches.map((lesson) => (
          <li key={lesson.slug}>
            <Link
              href={`/learn/lesson/${lesson.slug}`}
              style={{ display: "block", padding: 16, background: "#fff", border: "1px solid #E6EDF0", borderRadius: 14 }}
            >
              <strong>{lesson.title ?? lesson.slug}</strong>{lesson.preview && <span className="muted"> · Learning preview</span>}
              {lesson.summary ? <span style={{ display: "block", color: "#4A5A5F", fontSize: 14, marginTop: 4 }}>{lesson.summary}</span> : null}
            </Link>
          </li>
        ))}
      </ul>

      {!failed && query && matches.length === 0 && (
        <p style={{ marginTop: 16 }}>
          Nothing matched. Try a shorter word, or <Link className="text-link" href="/learn">browse all lessons</Link>.
        </p>
      )}
    </section>
  );
}
