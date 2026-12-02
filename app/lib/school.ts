/**
 * The only place school facts live. Nothing here is invented: a field that has not been
 * confirmed with the school stays null, and the UI hides it rather than showing a
 * placeholder. Fill these in and they appear across the site.
 */
export const school = {
  name: "Aunty Alice Schools",
  location: "Mararaba",
  phone: null as string | null,       // e.g. "+234 803 000 0000"
  whatsapp: null as string | null,    // digits only, for wa.me links
  email: null as string | null,
  address: null as string | null,
  officeHours: null as string | null,
};

export const contactChannels = [
  school.phone ? { kind: "phone", label: "Call the school office", href: `tel:${school.phone.replace(/\s/g, "")}`, value: school.phone } : null,
  school.whatsapp ? { kind: "whatsapp", label: "Message on WhatsApp", href: `https://wa.me/${school.whatsapp}`, value: school.whatsapp } : null,
  school.email ? { kind: "email", label: "Email the office", href: `mailto:${school.email}`, value: school.email } : null,
].filter(Boolean) as { kind: string; label: string; href: string; value: string }[];
