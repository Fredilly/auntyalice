# Owner checklist — missing institutional school content

The website is built to show a fact only once the school confirms it; unconfirmed fields stay
hidden rather than invented. This is the list of owner-supplied content needed to complete the
institutional pages. Give answers in any format (email/WhatsApp note); coding them into the site
is a small PR.

## P0 — contact and admissions (visitors cannot act without these)

| # | Item | Where it appears | Current state |
|---|---|---|---|
| 1 | School phone number(s) | `app/lib/school.ts` → contact page, envelope, enquiry fallback | `phone: null` |
| 2 | Official admissions WhatsApp number (digits only) | `school.whatsapp` + `NEXT_PUBLIC_ADMISSIONS_WHATSAPP` (Worker variable) | null; form only lets visitors copy the message |
| 3 | School office email | `school.email` | null |
| 4 | Street address / landmark for Mararaba campus | `school.address` (contact page, directions) | null (only "Mararaba, Nasarawa" shown) |
| 5 | Office hours (and best time to visit) | `school.officeHours` | null |
| 6 | School fees per class / term (or "available on request") | admissions FAQ + both school pages | page says "fees not yet confirmed" |
| 7 | Term dates and school calendar | admissions, both school pages | "term dates being confirmed" |
| 8 | Classes offered: age groups, nursery/primary classes, JSS1–SS3 streams | primary/secondary pages and admissions | page currently asks these as questions |
| 9 | Admission requirements and documents (birth certificate, transfer certificate, entrance test?) | admissions | generic "ask the school" |

## P1 — school identity and trust

| # | Item | Notes |
|---|---|---|
| 10 | Founding year and ownership/leadership names (proprietor, principal, head teacher) | A staff page does not exist yet; one named person with role is the minimum trust signal |
| 11 | Verified exam results (WAEC/NECO/BECE pass rates, best candidates) with year and source | Only publish figures the school can evidence; no estimated numbers |
| 12 | Examination centre/registration details (WAEC centre number if appropriate to publish) | parents ask this before senior year |
| 13 | Subjects offered per level and any optional subjects | feeds secondary page and helps Academy mapping |
| 14 | School uniform description and where to buy | admissions FAQ candidate |
| 15 | Transport / school bus routes and cost, if offered | admissions FAQ candidate |

## P2 — enrichment (nice once available)

| # | Item | Notes |
|---|---|---|
| 16 | Staff profiles (teacher names, subjects, qualifications, photos with written consent) | photo consent required |
| 17 | Approved photos of facilities (library, science lab, ICT room, playground) with consent | school-life gallery already has end-of-year photos |
| 18 | School policies parents ask for (safeguarding, bullying, device/phone use, fees policy) | publish PDFs or plain pages |
| 19 | Clubs, sports, societies and their meeting days | school-life page |
| 20 | News/notice archive (term openings, results, events) | no news page exists yet; needs an owner-editor and reviewing policy |
| 21 | Testimonials from parents/students with written permission | names/initials with consent only |

## What is already on the site and does not need re-supplying

- School name, town/state, primary/secondary levels, and the three-door homepage concept.
- End-of-year 2026 photo/video gallery (R2-hosted) and campus photography already in use.
- Enquiry flow (message preparation → WhatsApp or copy) and the no-account Alice Academy.
- Honest placeholders that state fees/term dates are being confirmed — replace those passages
  when items 6–8 are supplied.

## Fastest unblock

Item 2 alone (WhatsApp number) turns the admissions form from "copy the message" into a
one-tap enquiry, and items 1, 3–5 make the contact page usable. These six fields are a five-minute
owner task and the highest impact for parents.

## Deliberately not asked for / not stored

- No student records, marks or payment data on this site.
- No fabricated testimonials, results or staff names.
- Nothing on this checklist is published without the owner's confirmation, and student/parent
  photos require recorded consent.
