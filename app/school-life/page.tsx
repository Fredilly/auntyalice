import type { Metadata } from "next";
import { IconArrow, IconChevron } from "../components/icons";
import "../school-pages.css";

export const metadata: Metadata = {
  title: "School life",
  description: "Explore the campus at Aunty Alice Schools in Mararaba and ask about activities beyond the classroom.",
};

const activities = [
  { title: "Drama & theatre", description: "Storytelling, performance and confident speaking.", tone: "peach" },
  { title: "Sports & athletics", description: "Movement, teamwork and friendly competition.", tone: "blue" },
  { title: "Agriculture", description: "Learning about plants, growing food and caring for the environment.", tone: "green" },
  { title: "Science & technology", description: "Experiments, practical problem-solving and discovery.", tone: "blue" },
  { title: "Debate & literature", description: "Reading, discussing ideas and building an argument.", tone: "peach" },
  { title: "Art & music", description: "Creative expression through drawing, sound and performance.", tone: "green" },
];

export default function SchoolLife() {
  return (
    <main id="main" className="life-showcase">
      <header className="life-intro">
        <p className="eyebrow">AUNTY ALICE · MARARABA</p>
        <h1>Learning goes beyond the classroom.</h1>
        <p>Explore our campus and the possibilities for discovery, creativity and friendship.</p>
      </header>
      <section className="life-campus" aria-labelledby="campus-heading">
        <figure>
          <img src="/media/campus/courtyard-v1.webp" alt="A view of the Aunty Alice school courtyard" decoding="async" />
          <figcaption>Aunty Alice Schools, Mararaba.</figcaption>
        </figure>
        <div className="life-campus-copy">
          <p className="eyebrow">OUR CAMPUS</p>
          <h2 id="campus-heading">Come and see for yourself.</h2>
          <p>Ask about visiting the school, meeting staff and exploring the learning environment before making your decision.</p>
          <a href="/admissions" className="cta life-action">Ask about a school visit <IconArrow /></a>
        </div>
      </section>
      <section id="gallery" className="life-gallery" aria-labelledby="party-heading">
        <header>
          <p className="eyebrow">School gallery</p>
          <h2 id="party-heading">End-of-Year Party 2026</h2>
          <p>With balloons, colourful tents and a special guest, our courtyard became a dance floor.</p>
        </header>
        <figure>
          <img src="/media/campus/end-of-year/mascot.webp" width={768} height={1024} loading="lazy" decoding="async" alt="A child holding a green balloon meets a giant blue mascot in the school courtyard." />
        </figure>
        <figure>
          <video controls playsInline preload="none" width={640} height={360} poster="/media/campus/end-of-year/poster.webp" src="/media/campus/end-of-year/party.mp4" aria-label="Pupils dancing between the tents at the end-of-year party" />
          <figcaption>Watch the courtyard dance · 14 seconds</figcaption>
        </figure>
      </section>
      <section className="life-activities" aria-labelledby="activities-heading">
        <header>
          <p className="eyebrow">BEYOND LESSONS</p>
          <h2 id="activities-heading">Room to discover new interests.</h2>
          <p>These are proposed activities, not a confirmed list of current clubs. Ask the school about availability, age groups and supervision.</p>
        </header>
        <div className="life-activity-grid">
          {activities.map((activity,index) => (
            <article className={"life-activity life-"+activity.tone} key={activity.title}>
              <span className="life-number" aria-hidden="true">{String(index+1).padStart(2,"0")}</span>
              <h3>{activity.title}</h3>
              <p>{activity.description}</p>
            </article>
          ))}
        </div>
        <a className="life-quiet" href="/admissions">Ask about activities <IconChevron /></a>
      </section>
      <section className="life-family" aria-labelledby="family-heading">
        <img src="/media/campus/adults-v1.webp" alt="" width={1280} height={640} loading="lazy" decoding="async" />
        <div>
          <p className="eyebrow">FOR FAMILIES</p>
          <h2 id="family-heading">Questions worth asking.</h2>
          <ul>
            <li>Which activities are available this term?</li>
            <li>Who supervises each activity?</li>
            <li>Are there additional costs or equipment requirements?</li>
          </ul>
          <a className="cta life-action" href="/admissions">Start an enquiry <IconArrow /></a>
        </div>
      </section>
    </main>
  );
}
