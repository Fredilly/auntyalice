import Link from "next/link";
import { IconArrow, IconBook, IconTarget, IconPulse, IconChevron, IconDoc } from "./icons";
import "../school-pages.css";

const content = {
  primary: {
    label: "Primary school",
    title: "Big dreams begin small.",
    lead: "Curiosity, creativity and a confident beginning. Explore the next step in your child's education at Aunty Alice.",
    heading: "Small steps. Big discoveries.",
    intro: "Explore the foundations of learning, and the questions to ask when choosing a primary school.",
    themes: [
      {title:"Words and stories",text:"Reading, speaking and expressing ideas.",Icon:IconBook},
      {title:"Numbers and discovery",text:"Making sense of numbers, patterns and the world around us.",Icon:IconTarget},
      {title:"Growing together",text:"Confidence, friendship and creative expression.",Icon:IconPulse},
    ],
    questions:["What classes and age groups are available?","How is reading and numeracy taught?","How can parents follow their child's progress?"],
    next:"Looking ahead to secondary school?",
    other:"secondary",
  },
  secondary: {
    label: "Secondary school",
    title: "Build your own tomorrow.",
    lead: "Academic curiosity, independent thinking and preparation for the next chapter. Explore secondary education at Aunty Alice.",
    heading: "Learning with purpose.",
    intro: "Explore the academic journey and the questions to discuss with the school before applying.",
    themes:[
      {title:"Academic foundations",text:"Mathematics, language and scientific thinking.",Icon:IconBook},
      {title:"Independent discovery",text:"Ask questions, solve problems and connect ideas.",Icon:IconTarget},
      {title:"Preparing for tomorrow",text:"Build study habits and explore future examinations.",Icon:IconDoc},
    ],
    questions:["Which junior and senior secondary classes are available?","Which subjects and examination pathways are offered?","How does the school support examination preparation?"],
    next:"Exploring primary education instead?",
    other:"primary",
  },
} as const;

function SchoolIllustration({primary}:{primary:boolean}) {
  return <svg viewBox="0 0 440 300" className="school-illustration" aria-hidden="true" focusable="false" fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M45 244Q10 173 64 90T217 37Q348 11 393 115T371 249Z" fill={primary?"#F9DCC5":"#DCE9EF"}/>
    <path d="M32 255H409" stroke="#34312E" strokeWidth="2" opacity=".18"/>
    {primary?<g stroke="#34312E" strokeWidth="2.8">
      <path d="M72 165Q141 142 218 184Q292 142 365 165V246Q289 223 218 254Q140 223 72 246Z" fill="#FFFDF9"/><path d="M218 184V254M89 184q62-10 110 15m-110 8q62-10 110 15m41-23q48-25 107-15m-107 38q48-25 107-15" stroke="#A5A099"/>
      <rect x="93" y="70" width="65" height="65" rx="11" fill="#F9C66D" transform="rotate(-12 125 102)"/><path d="m109 113 14-34 15 34m-24-12h19" strokeWidth="4"/>
      <circle cx="244" cy="91" r="37" fill="#B9DCC2"/><path d="M225 91h38m-19-19v38" strokeWidth="4"/>
      <path d="m302 132 48-63 18 13-48 63-25 13Z" fill="#F26B0F"/><path d="m350 69 10-12 18 13-10 12M295 158l8-21 17 8"/>
      <path d="M61 111v24m-12-12h24m328-21v22m-11-11h22M183 41v18m-9-9h18" stroke="#B95013"/>
    </g>:<g stroke="#203B3B" strokeWidth="2.8">
      <path d="M64 198q65-24 134 13 70-37 134-13v48q-64-23-134 10-69-33-134-10Z" fill="#FFFDF9"/><path d="M198 211v45M81 215q54-14 100 10m36 0q47-24 98-10"/>
      <path d="M99 71v49l-34 55q-6 12 9 12h86q15 0 8-12l-34-55V71M94 71h45" fill="#F8FDFB"/><path d="M84 153h65l16 26H69Z" fill="#B9DCC2"/><circle cx="117" cy="165" r="4" fill="#203B3B"/>
      <rect x="187" y="48" width="116" height="118" rx="11" fill="#FFFDF9"/><path d="M204 145V69m0 76h82m-68-17 20-22 17 9 26-35" stroke="#175B77" strokeWidth="4"/><path d="m270 80 11 0v11" stroke="#175B77"/>
      <circle cx="349" cy="116" r="26" fill="#F9C66D"/><path d="M349 101v30m-15-15h30M337 178l44-43m-21 44h21v-21" stroke="#175B77"/>
      <path d="m40 89 14-14m-14 0 14 14m334-31v24m-12-12h24" stroke="#175B77"/>
    </g>}
  </svg>;
}

export default function SchoolPage({level}:{level:"primary"|"secondary"}) {
  const c=content[level],primary=level==="primary";
  return <main id="main" className={`school-showcase school-showcase-${level}`}>
    <section className="school-showcase-hero">
      <div className="school-showcase-copy">
        <p className="eyebrow">AUNTY ALICE · {c.label.toUpperCase()}</p>
        <h1>{c.title}</h1>
        <figure className="school-banner-art"><img src="/media/campus/pupils-v1.webp" alt="Pupils in blue uniforms reading together" width={1280} height={640} loading="eager" decoding="async" /></figure><p>{c.lead}</p>
        <Link className="cta school-apply" prefetch={false} href={`/admissions?level=${level}`}>Explore admissions <IconArrow/></Link>
        <Link className="school-quiet" href="/school-life">Discover school life <IconChevron/></Link>
      </div>
      <div className="school-showcase-art"><SchoolIllustration primary={primary}/></div>
    </section>
    <section className="school-showcase-section" aria-labelledby="school-learning-title">
      <header><p className="eyebrow">THE LEARNING JOURNEY</p><h2 id="school-learning-title">{c.heading}</h2><p>{c.intro}</p></header>
      <div className="school-theme-grid">{c.themes.map(({title,text,Icon})=><article key={title} className="school-theme"><span className="school-theme-icon"><Icon/></span><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
    <section className="school-showcase-section school-family" aria-labelledby="school-family-title">
      <div><figure className="school-family-art"><img src="/media/campus/adults-v1.webp" alt="Parents and teachers talking together" width={1280} height={640} loading="lazy" decoding="async" /></figure><p className="eyebrow">FOR FAMILIES</p><h2 id="school-family-title">Make an informed choice.</h2><p>Ask the school about the things that matter most to your child. Official class details, fees and term dates are being confirmed.</p></div>
      <div className="school-family-questions"><h3>Questions to bring to your enquiry</h3><ul>{c.questions.map(q=><li key={q}><IconChevron/><span>{q}</span></li>)}</ul><Link className="school-quiet" prefetch={false} href={`/admissions?level=${level}`}>Start an enquiry <IconArrow/></Link></div>
    </section>
    <section className="school-showcase-section school-next" aria-label="Next steps">
      <Link className="school-next-card" href={`/${c.other}`}><div><h3>{c.next}</h3><p>Explore {c.other} school</p></div><IconChevron/></Link>
      <Link className="school-next-card" href="/learn"><div><h3>Keep learning with Alice Academy.</h3><p>Free lessons and examination practice</p></div><IconChevron/></Link>
    </section>
    <section className="school-showcase-end"><h2>Find your child's next step.</h2><p>Explore admissions and ask about the right class for your child.</p><Link className="cta school-apply" prefetch={false} href={`/admissions?level=${level}`}>Explore admissions <IconArrow/></Link></section>
  </main>;
}
