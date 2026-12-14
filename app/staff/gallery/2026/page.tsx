import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { currentStaffActor } from "../../../lib/staff-auth.mjs";

export const metadata = { title: "School gallery 2026 · End-of-Year Party" };
export default async function GalleryPreview() {
  const actor = await currentStaffActor({headers:await headers()});
  if (actor?.role !== "admin") notFound();
  return (
    <div className="life-showcase">
      <section id="gallery" className="life-gallery" aria-labelledby="party-heading">
        <header>
          <p className="eyebrow">School gallery · 2026 · Private preview</p>
          <h2 id="party-heading">End-of-Year Party</h2>
          <p>With balloons, colourful tents and a special guest, our courtyard became a dance floor.</p>
        </header>
        <figure>
          <img src="/api/staff/gallery/mascot.webp" width={768} height={1024} loading="lazy" decoding="async" alt="A child holding a green balloon meets a giant blue mascot in the school courtyard." />
        </figure>
        <figure>
          <video controls playsInline preload="none" width={640} height={360} poster="/api/staff/gallery/poster.webp" src="/api/staff/gallery/party.mp4" aria-label="Pupils dancing between the tents at the end-of-year party" />
          <figcaption>Watch the courtyard dance · 14 seconds</figcaption>
        </figure>
      </section>
    </div>
  );
}
