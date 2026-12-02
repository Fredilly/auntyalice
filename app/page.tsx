import Link from "next/link";
import HeroMedia from "./components/hero";

/**
 * Intent router, not a table of contents.
 * Three audiences, three doors: a parent applying, a student revising, someone
 * checking the school out. Everything else sits one level deeper.
 */

const doors = [
  {
    href: "/admissions",
    kicker: "For parents",
    title: "Is this the right school for my child?",
    body: "Explore admissions for our primary and secondary schools in Mararaba.",
    action: "Explore admissions",
    tone: "door-primary",
    art: "parents" as const,
    image: "/media/campus/adults-v1.webp",
    imageAlt: "Parents and teachers in conversation",
  },
  {
    href: "/learn",
    kicker: "For students",
    title: "Ready to learn and pass your exams?",
    body: "Explore free lessons and practice for WAEC, NECO and JAMB.",
    action: "Open Alice Academy",
    tone: "door-dark",
    art: "students" as const,
    image: "/media/campus/pupils-v1.webp",
    imageAlt: "Pupils in blue uniforms reading together",
  },
  {
    href: "/primary",
    kicker: "Our school",
    title: "What is life at Aunty Alice like?",
    body: "Explore our primary and secondary school experiences.",
    action: "Explore the school",
    tone: "door-neutral",
    art: "school" as const,
  },
];

type DoorArtKind = "parents" | "students" | "school";

function DoorArt({ kind }: { kind: DoorArtKind }) {
  return (
    <svg className="door-art" viewBox="0 0 240 112" fill="none" aria-hidden="true" focusable="false" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 97 Q120 101 220 97" stroke="currentColor" opacity=".16" strokeWidth="1.5" />
      {kind === "parents" && <>
        <path d="M47 84 Q35 52 59 31 Q83 10 124 28 T190 52 Q201 78 181 94Z" fill="#FCE8D9" />
        <g stroke="#34312E" strokeWidth="2.7">
          <circle cx="89" cy="32" r="12"/><path d="M83 31h.1m12 0h.1m-11 6q5 5 10 0M89 44v27l-14 24m14-24 14 24M89 49 69 65m20-16 28 18"/>
          <circle cx="133" cy="53" r="9"/><path d="M129 53h.1m8 0h.1m-8 4q4 4 8 0M133 62v17l-10 17m10-17 12 17m-12-29-16 0m16 0 15 8"/>
          <rect x="144" y="62" width="12" height="17" rx="4" fill="#F26B0F" stroke="#34312E"/>
          <path d="M166 28l3-7m5 13 8-2m-17 5 4 7" stroke="#B95013"/>
        </g>
        <path d="M48 48c-8-10-18 3 0 14 18-11 8-24 0-14Z" fill="#F26B0F"/>
      </>}
      {kind === "students" && <>
        <path d="M51 83Q29 58 62 30T153 20Q194 25 198 59T165 96H75Z" fill="#E3F0FA"/>
        <g stroke="#34312E" strokeWidth="2.7">
          <circle cx="117" cy="38" r="12"/><path d="M112 37h.1m10 0h.1m-10 6q5 4 10 0M117 50v22m0-15L94 72m23-15 22 15M117 72l-24 17m24-17 25 17"/>
          <path d="M82 66q18-7 35 5 17-12 35-5v18q-18-7-35 3-17-10-35-3Z" fill="white"/><path d="M117 71v16" />
          <path d="m48 34 9-9m-9 0 9 9m-12 19h14m-7-7v14" stroke="#175B77"/>
          <path d="M176 30q-15 0-15 12 0 7 8 11v7h14v-7q8-4 8-11 0-12-15-12Z" fill="#FFE5AE"/><path d="M170 64h12"/>
          <path d="m158 84 14-16 5 5-16 14-5 1Z" fill="#F26B0F"/>
        </g>
      </>}
      {kind === "school" && <>
        <path d="M40 86Q27 60 58 30Q96 5 149 24Q202 40 199 74L183 97H54Z" fill="#E4F0E5"/>
        <g stroke="#34312E" strokeWidth="2.7">
          <path d="M68 91V45l49-27 49 27v46Z" fill="white"/><path d="M62 46l55-31 55 31" stroke="#175B77" strokeWidth="4"/>
          <path d="M108 91V69h18v22M83 52h12v12H83zm55 0h12v12h-12z" fill="#FCE8D9"/>
          <circle cx="117" cy="42" r="8" fill="#FFE5AE"/><path d="M117 38v4l3 2"/>
          <path d="M117 15V5l19 3-19 4" fill="#F26B0F"/>
          <path d="M47 91V69m0 7c-24 0-22-31 0-30 22-1 24 30 0 30Z" fill="#B9DCC2"/>
          <circle cx="188" cy="66" r="6"/><path d="M188 72v12l-7 12m7-12 8 12m-8-20-10 5m10-5 10-5"/>
        </g>
      </>}
    </svg>
  );
}

export default function Home() {
  return (
    <main id="main" className="home-page">
      <section className="hero campus-hero">
        <HeroMedia poster="/media/campus/courtyard-v1.webp" />
        <div className="hero-content">
          <p className="eyebrow">MARARABA, NASARAWA · NIGERIA</p>
          <h1>Growing minds.<br /><em>Opening futures.</em></h1>
          <p>Primary and secondary school, plus a free academy for the exams that decide what comes next.</p>
          <div className="actions">
            <Link className="cta" href="/admissions">Explore admissions</Link>
            <Link className="outline-cta" href="/learn">Explore Alice Academy</Link>
          </div>
        </div>
      </section>

      <div className="shell">
        <section className="section door-section">
          <header className="door-heading">
            <p className="eyebrow">A PLACE FOR EVERY LEARNER</p>
            <h2>Where would you like to go?</h2>
            <p>Find your next step at Aunty Alice.</p>
          </header>
          <div className="door-grid">
            {doors.map((door) => (
              <Link className={`door ${door.tone}`} href={door.href} key={door.href}>
                <div className="door-art-panel">
                  {"image" in door && door.image
                    ? <img src={door.image} alt={door.imageAlt} width={1280} height={640} loading="lazy" decoding="async" />
                    : <DoorArt kind={door.art} />}
                </div>
                <span className="card-index">{door.kicker}</span>
                <h3>{door.title}</h3>
                <p>{door.body}</p>
                <span className="door-action">{door.action}<span aria-hidden="true" className="door-arrow">→</span></span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
