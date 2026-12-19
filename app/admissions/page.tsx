import type { Metadata } from "next";
import EnquiryForm from "./enquiry-form";
import { IconChevron } from "../components/icons";
import "../school-pages.css";

export const metadata: Metadata = {
  title: "Admissions",
  description: "Explore primary and secondary admissions at Aunty Alice Schools in Mararaba, Nasarawa State. Prepare an enquiry about requirements, fees or a school visit.",
};
const whatsapp=process.env.NEXT_PUBLIC_ADMISSIONS_WHATSAPP;
const questions=[
  ["What are the admission requirements?","Ask the school which documents and entry requirements apply to the class you are considering."],
  ["How much are the school fees?","The current fee schedule has not yet been confirmed for this website. Select School fees in your enquiry."],
  ["Can I visit the school?","Select Arrange a school visit to ask the school about suitable times."],
  ["Which class should my child join?","Select your preferred school level, or Not sure yet. The school can advise you about available classes."],
];
export default function Admissions(){
  return <main id="main" className="admission-showcase">
    <header className="admission-hero"><p className="eyebrow">AUNTY ALICE · MARARABA, NASARAWA</p><h1>Your child's next chapter starts here.</h1><p>Explore primary and secondary admissions. Ask about fees, available classes or visiting the school.</p></header>
    <div className="admission-layout">
      <section className="admission-panel admission-welcome" aria-label="Welcome">
          <figure className="admission-welcome-art"><img src="/media/campus/adults-v1.webp" alt="Parents and teachers talking together" width={1280} height={640} loading="eager" decoding="async" /></figure>
          <p className="eyebrow">A WELCOME FROM THE SCHOOL</p>
          <h2>We would like to meet you.</h2>
          <p className="admission-hint">Come and see the school, ask the awkward questions, and decide with your child present.</p>
        </section>
        <section className="admission-panel" aria-labelledby="enquiry-heading"><h2 id="enquiry-heading">Start an enquiry</h2><p className="admission-hint">Prepare a message in three simple steps.</p><EnquiryForm whatsapp={whatsapp}/></section>
      <aside className="admission-side">
        <section className="admission-panel"><p className="eyebrow">YOUR NEXT STEP</p><h2>From enquiry to application</h2><ol className="admission-steps"><li><strong>Prepare your enquiry</strong><p>Choose the school and what you want to know.</p></li><li><strong>Speak with the school</strong><p>Confirm available places, fees and requirements.</p></li><li><strong>Plan a visit or application</strong><p>Agree the next steps directly with the school.</p></li></ol></section>
        <section className="admission-panel"><h2>Choosing a school?</h2><a className="admission-school-link" href="/primary">Explore primary school <IconChevron/></a><a className="admission-school-link" href="/secondary">Explore secondary school <IconChevron/></a></section>
        <section className="admission-panel admission-faq"><h2>Common questions</h2>{questions.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
      </aside>
    </div>
  </main>;
}
