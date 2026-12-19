import Link from "next/link";
import { school, contactChannels } from "../lib/school";
import "../school-pages.css";

export const metadata = {
  title: `Contact · ${school.name}`,
  description: `Contact ${school.name}, ${school.location}. Enquiries about admissions and the Alice Academy.`,
};

/** No invented details: a channel appears only once the school has confirmed it. */
export default function Contact() {
  return (
    <main id="main" className="shell">
      <section className="page-intro">
        <p className="eyebrow">Contact</p>
        <h1>Talk to the school.</h1>
        <p>
          {school.name}, {school.location}. Admissions questions are best sent through the
          enquiry form, which opens a message you send straight from your own phone.
        </p>
      </section>

      {contactChannels.length > 0 && (
        <section className="section">
          <ul className="contact-list">
            {contactChannels.map((channel) => (
              <li key={channel.kind}>
                <a className="cta" href={channel.href}>{channel.label}</a>
                <span className="muted">{channel.value}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {school.address && (
        <section className="section">
          <h2 className="display">Visit</h2>
          <p>{school.address}</p>
          {school.officeHours && <p className="muted">{school.officeHours}</p>}
        </section>
      )}

      <section className="section">
        <h2 className="display">Admissions</h2>
        <p>Ask about places, fees and term dates. We reply to enquiries in the order they arrive.</p>
        <p className="actions"><Link className="cta" href="/admissions">Send an enquiry</Link></p>
      </section>
    </main>
  );
}
