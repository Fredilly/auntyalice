import Link from "next/link";

/**
 * A 404 should get someone moving again, not tell them they are wrong.
 */
export default function NotFound() {
  return (
    <main id="main" className="shell" data-not-found="true">
      <p className="eyebrow">AUNTY ALICE</p>
      <h1>That page isn&apos;t here.</h1>
      <p>The address may have changed, or the page may not have been published yet.</p>
      <p>Where you probably wanted to go:</p>
      <ul>
        <li><Link className="text-link" href="/learn">Alice Academy — lessons, subjects and practice</Link></li>
        <li><Link className="text-link" href="/learn/subjects">Browse subjects by examination</Link></li>
        <li><Link className="text-link" href="/">The school home page</Link></li>
        <li><Link className="text-link" href="/admissions">Admissions and enquiries</Link></li>
      </ul>
      <p>Lessons awaiting academic review are not public yet. If a teacher shared a link with you, ask them for access.</p>
    </main>
  );
}
