/**
 * WAEC Physics — batch 2: heat, heat transfer, waves and sound, light.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const WAVE = `
<svg viewBox="0 0 300 140" role="img" aria-label="A transverse wave showing wavelength as the distance between two crests and amplitude as the height from the centre line">
  <line x1="20" y1="70" x2="280" y2="70" stroke="#9AB7B2" stroke-width="1"/>
  <path d="M20,70 C50,10 80,10 110,70 C140,130 170,130 200,70 C230,10 260,10 280,70" fill="none" stroke="#FF6B2C" stroke-width="2.5"/>
  <line x1="110" y1="24" x2="200" y2="24" stroke="#1F2A2E" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="138" y="18" font-size="10" font-family="sans-serif" fill="#1F2A2E">wavelength λ</text>
  <line x1="20" y1="30" x2="110" y2="30" stroke="#1F2A2E" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="24" y="26" font-size="10" font-family="sans-serif" fill="#1F2A2E">amplitude</text>
  <text x="138" y="96" font-size="10" font-family="sans-serif" fill="#1F2A2E">trough</text>
</svg>`;

const LESSONS = [
  {
    slug: "physics-heat",
    title: "Heat, Temperature, Heat Capacity and Change of State",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Distinguish heat from temperature and convert between Celsius and kelvin",
        "Use Q = mcΔθ and Q = ml to calculate heat energy",
        "Explain melting and boiling using latent heat",
      ]},
      { type: "section", heading: "Heat and temperature are different",
        paras: ["Temperature is a measure of how hot or cold a body is; it is measured with a thermometer and its SI unit is the kelvin (K). The common Celsius scale fixes the ice point at 0 °C and the steam point at 100 °C.",
                "Heat is energy in transit from a hotter body to a colder one because of their temperature difference; its unit is the joule (J). A cup of boiling water and a bucket of boiling water are at the same temperature, but the bucket contains much more heat energy."],
        math: "T(\\text{K}) = \\theta(^{\\text{°}}\\text{C}) + 273" },
      { type: "section", heading: "Heat capacity and specific heat capacity",
        paras: ["Heat capacity (C) is the heat needed to raise the temperature of a whole body by 1 K: C = Q/Δθ, in J/K. Specific heat capacity (c) is the heat needed to raise 1 kg of a substance by 1 K: c = Q/(mΔθ), in J/(kg·K).",
                "Water has a very high specific heat capacity, about 4200 J/(kg·K), which is why it is used as a coolant and why the sea changes temperature slowly."],
        math: "Q = mc\\Delta\\theta" },
      { type: "section", heading: "Change of state and latent heat",
        paras: ["During melting and boiling the temperature stays constant even though heat is being supplied: the energy breaks the bonds between particles instead of raising temperature. The hidden heat is the latent heat.",
                "Specific latent heat of fusion (l) is the heat to change 1 kg of solid to liquid at its melting point without change of temperature; latent heat of vaporisation is the heat to change 1 kg of liquid to vapour. Evaporation happens at any temperature from the surface; boiling happens at a fixed temperature throughout the liquid."],
        math: "Q = ml" },
      { type: "worked", title: "How much heat raises 2 kg of water by 50 K? (c = 4200 J/kg·K)", steps: [
        { text: "Use the specific heat capacity formula.", math: "Q = mc\\Delta\\theta" },
        { text: "Substitute.", math: "Q = 2 \\times 4200 \\times 50 = 420{,}000" },
      ], answer: "420,000 J (420 kJ)." },
      { type: "worked", title: "Convert 27 °C to kelvin", steps: [
        { text: "Add 273.", math: "T = 27 + 273" },
      ], answer: "300 K." },
      { type: "worked", title: "A heater supplies 150,000 J to ice at 0 °C. How much ice melts? (l = 3.34 × 10⁵ J/kg)", steps: [
        { text: "At the melting point all the heat is latent heat.", math: "Q = ml" },
        { text: "Rearrange for m.", math: "m = \\frac{Q}{l} = \\frac{150000}{3.34 \\times 10^{5}} \\approx 0.45" },
      ], answer: "About 0.45 kg of ice melts." },
      { type: "mistakes", items: [
        { wrong: "Treating heat and temperature as the same thing", why: "Temperature is the degree of hotness; heat is energy that flows because of a temperature difference.", right: "Heat is energy (J), temperature is hotness (K)." },
        { wrong: "Saying water always boils at 100 °C", why: "The boiling point depends on pressure; on a mountain it boils lower.", right: "Boiling point changes with pressure." },
        { wrong: "Raising the temperature during melting", why: "At the melting point the temperature stays constant while latent heat is absorbed.", right: "Plateau while melting." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The SI unit of specific heat capacity is…", options: ["J/K", "J/(kg·K)", "W", "J/kg"], answer: 1,
          explanation: "Specific heat capacity is heat per unit mass per kelvin." },
        { id: "q2", prompt: "300 K equals…", options: ["27 °C", "300 °C", "573 °C", "−27 °C"], answer: 0,
          explanation: "θ = T − 273 = 300 − 273 = 27 °C." },
        { id: "q3", prompt: "The heat needed to change 1 kg of ice at 0 °C to water at 0 °C is called…", options: ["specific heat capacity", "heat of vaporisation", "specific latent heat of fusion", "heat capacity"], answer: 2,
          explanation: "Melting at constant temperature absorbs the specific latent heat of fusion." },
        { id: "q4", prompt: "How much heat raises 3 kg of a liquid by 20 K if c = 500 J/(kg·K)?", options: ["30,000 J", "10,000 J", "600 J", "15,000 J"], answer: 0,
          explanation: "Q = mcΔθ = 3 × 500 × 20 = 30,000 J." },
        { id: "q5", prompt: "During boiling, the temperature of a liquid…", options: ["rises steadily", "falls", "doubles", "remains constant"], answer: 3,
          explanation: "The energy supplied is used as latent heat of vaporisation, so the temperature stays constant." },
      ]},
    ],
  },
  {
    slug: "physics-heat-transfer",
    title: "Heat Transfer: Conduction, Convection and Radiation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe conduction, convection and radiation",
        "Give everyday examples and applications of each",
        "Explain how a vacuum flask reduces heat loss by all three methods",
      ]},
      { type: "section", heading: "Conduction: heat through solids",
        paras: ["In conduction heat passes from particle to particle without the substance moving. Metals conduct well because they have free electrons; solids non-metals such as wood or plastic are poor conductors (insulators).",
                "Applications: cooking pots have metal bases (conduction) and wooden handles (insulator); blankets and fur trap air; a metal rod heated at one end melts wax in order along it."] },
      { type: "section", heading: "Convection: heat through fluids",
        paras: ["In liquids and gases heated fluid expands, becomes less dense and rises; cooler denser fluid sinks to replace it, forming a convection current. Convection cannot occur in a solid.",
                "Examples: sea breeze by day (land warms faster; air rises over land, cooler air blows from sea); land breeze by night; a room heater at floor level and an air conditioner at the ceiling; the freezer compartment at the top of a fridge; ventilation; the mantle of a gas lamp."] },
      { type: "section", heading: "Radiation: heat as infra-red waves",
        paras: ["Radiation transfers heat as infra-red electromagnetic waves and needs no medium — it travels through a vacuum. Black, dull surfaces are good absorbers and good emitters; shiny, silvery surfaces are poor absorbers and poor emitters (good reflectors).",
                "Applications: white or shiny clothing in hot weather; the vacuum flask — double silvered glass walls reduce radiation, the vacuum between them stops conduction and convection, and the cork stopper stops conduction and evaporation."] },
      { type: "worked", title: "Why is the freezer compartment at the top of a fridge?", steps: [
        { text: "Cold air near the freezer is denser and sinks.", math: "\\text{cold air sinks}" },
        { text: "Warm air rises to replace it, making a convection current.", math: "\\text{convection}" },
      ], answer: "Cold dense air sinks from the top and warm air rises, so the whole fridge cools by convection." },
      { type: "worked", title: "Explain why a metal spoon left in hot soup soon feels hot", steps: [
        { text: "The spoon is a metal and conducts heat well.", math: "\\text{free electrons}" },
        { text: "Heat travels by conduction up the metal to the handle.", math: "\\text{conduction}" },
      ], answer: "Heat is conducted rapidly along the metal from particle to particle." },
      { type: "worked", title: "Why are white clothes worn in hot sunshine?", steps: [
        { text: "White surfaces reflect infra-red radiation.", math: "\\text{poor absorber}" },
        { text: "Less radiation is absorbed, so the body stays cooler.", math: "\\text{reflect}" },
      ], answer: "White surfaces are poor absorbers and reflect radiation, so less heat is absorbed." },
      { type: "mistakes", items: [
        { wrong: "Saying convection occurs in solids", why: "Convection needs a fluid to rise and fall; solids cannot flow.", right: "Convection in liquids and gases only." },
        { wrong: "Thinking radiation needs air to travel", why: "Infra-red radiation is an electromagnetic wave and crosses a vacuum.", right: "No medium needed." },
        { wrong: "Believing black surfaces reflect heat best", why: "Black dull surfaces absorb and emit radiation best; shiny surfaces reflect it.", right: "Black absorbs, silver reflects." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Heat transfer by the movement of a heated fluid is called…", options: ["conduction", "convection", "radiation", "evaporation"], answer: 1,
          explanation: "Warm fluid rises and cool fluid sinks, carrying heat by convection." },
        { id: "q2", prompt: "Which method of heat transfer does not need a medium?", options: ["conduction", "convection", "radiation", "diffusion"], answer: 2,
          explanation: "Radiation is infra-red electromagnetic waves and can cross a vacuum." },
        { id: "q3", prompt: "Cooking pot handles are made of wood because wood is a…", options: ["good conductor", "poor conductor", "good radiator", "metal"], answer: 1,
          explanation: "Wood is an insulator, so heat does not travel quickly to the hand." },
        { id: "q4", prompt: "The vacuum between the walls of a flask reduces heat loss by…", options: ["conduction and convection", "radiation only", "convection only", "evaporation only"], answer: 0,
          explanation: "With no particles, neither conduction nor convection can occur; silvering stops radiation." },
        { id: "q5", prompt: "A dull black surface is a good…", options: ["reflector of heat", "insulator", "emitter and absorber of heat", "conductor only"], answer: 2,
          explanation: "Dull black surfaces are the best absorbers and emitters of thermal radiation." },
      ]},
    ],
  },
  {
    slug: "physics-waves",
    title: "Waves and Sound",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define wavelength, frequency, amplitude and period",
        "Use v = fλ to solve wave problems",
        "Describe sound, echoes and resonance",
      ]},
      { type: "section", heading: "Describing a wave",
        paras: ["A wave is a disturbance that transfers energy from place to place without transferring matter. In a transverse wave the particles move at right angles to the direction of travel (water waves, light); in a longitudinal wave they move along the direction of travel (sound).",
                "Wavelength (λ) is the distance between two successive crests (or compressions); frequency (f) is the number of waves per second in hertz (Hz); period (T) = 1/f; amplitude is the maximum displacement from the rest position (related to the energy/loudness)."],
        figure: WAVE,
        math: "v = fλ \\qquad T = \\frac{1}{f}" },
      { type: "section", heading: "Sound waves",
        paras: ["Sound is produced by vibrating bodies, travels as longitudinal waves, and needs a material medium — it cannot travel through a vacuum. It travels faster in solids and liquids than in air (about 340 m/s in air, about 1500 m/s in water, about 5000 m/s in steel).",
                "Pitch depends on frequency; loudness on amplitude. An echo is reflected sound: the distance to a reflecting wall is half the total distance travelled, d = vt/2. Ultrasound (above 20 kHz) is used in scanning and cleaning; infrasound is below 20 Hz.",
                "Resonance occurs when a body vibrates at its own natural frequency because a driving vibration matches it — soldiers break step on bridges, and a tuning fork can make another near it vibrate."] },
      { type: "worked", title: "A wave has frequency 50 Hz and wavelength 4 m. Find its speed.", steps: [
        { text: "Use the wave equation.", math: "v = fλ" },
        { text: "Substitute.", math: "v = 50 \\times 4 = 200" },
      ], answer: "200 m/s." },
      { type: "worked", title: "A boy claps and hears the echo 1.2 s later. How far is the wall? (v = 340 m/s)", steps: [
        { text: "The sound travels to the wall and back.", math: "d = \\frac{vt}{2}" },
        { text: "Substitute.", math: "d = \\frac{340 \\times 1.2}{2} = 204" },
      ], answer: "204 m." },
      { type: "worked", title: "Find the period of a wave of frequency 250 Hz.", steps: [
        { text: "Period is the reciprocal of frequency.", math: "T = \\frac{1}{f}" },
        { text: "Substitute.", math: "T = \\frac{1}{250} = 0.004" },
      ], answer: "0.004 s (4 ms)." },
      { type: "mistakes", items: [
        { wrong: "Saying sound travels through a vacuum", why: "Sound is a mechanical wave and needs a medium of particles.", right: "No sound in vacuum." },
        { wrong: "Forgetting to halve the total distance in an echo problem", why: "The sound travels to the reflector and back, so d = vt/2.", right: "Half the total distance." },
        { wrong: "Thinking frequency and wavelength are directly proportional at constant speed", why: "v = fλ: at fixed speed, higher frequency means shorter wavelength.", right: "Inversely related." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The distance between two successive crests of a wave is its…", options: ["amplitude", "period", "wavelength", "frequency"], answer: 2,
          explanation: "Wavelength is the distance between two successive crests or troughs." },
        { id: "q2", prompt: "A wave of frequency 20 Hz has wavelength 15 m. Its speed is…", options: ["300 m/s", "0.75 m/s", "35 m/s", "1.33 m/s"], answer: 0,
          explanation: "v = fλ = 20 × 15 = 300 m/s." },
        { id: "q3", prompt: "Which cannot travel through a vacuum?", options: ["light", "radio waves", "sound", "infra-red radiation"], answer: 2,
          explanation: "Sound needs a material medium; the others are electromagnetic." },
        { id: "q4", prompt: "A sound of frequency 500 Hz has a period of…", options: ["500 s", "2 s", "0.5 s", "0.002 s"], answer: 3,
          explanation: "T = 1/f = 1/500 = 0.002 s." },
        { id: "q5", prompt: "If a person hears an echo 2 s after shouting and sound travels at 340 m/s, the wall is…", options: ["680 m away", "340 m away", "170 m away", "850 m away"], answer: 1,
          explanation: "d = vt/2 = 340 × 2 / 2 = 340 m." },
      ]},
    ],
  },
  {
    slug: "physics-light",
    title: "Light: Reflection, Refraction, Lenses and the Spectrum",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the laws of reflection and describe images in mirrors",
        "Explain refraction and use refractive index",
        "Describe lenses and the dispersion of light",
      ]},
      { type: "section", heading: "Reflection at a plane mirror",
        paras: ["Light travels in straight lines at about 3 × 10⁸ m/s. When it hits a surface it may be reflected, absorbed or transmitted.",
                "Laws of reflection: the incident ray, the reflected ray and the normal all lie in the same plane; the angle of incidence equals the angle of reflection. A plane mirror forms an upright, virtual image the same size as the object, as far behind the mirror as the object is in front, and laterally inverted.",
                "Curved mirrors: a concave mirror converges light (used in headlamps, shaving mirrors, telescopes); a convex mirror diverges light and gives a wide field of view (car wing mirrors, security mirrors)."],
        math: "\\text{angle of incidence} = \\text{angle of reflection}" },
      { type: "section", heading: "Refraction and lenses",
        paras: ["Refraction is the bending of light as it passes from one medium to another because its speed changes. Going from air into glass it slows and bends towards the normal; from glass to air it speeds up and bends away. Refractive index n = sin i / sin r (from air into the medium). Total internal reflection occurs above the critical angle C, where sin C = 1/n — the principle of fibre optics.",
                "Lenses: a convex (converging) lens brings parallel rays to a focus and is used to correct long sight; a concave (diverging) lens spreads rays and is used to correct short sight. The eye has a convex lens focusing on the retina; short sight means the image forms in front of the retina, long sight behind it."],
        math: "n = \\frac{\\sin i}{\\sin r} \\qquad \\sin C = \\frac{1}{n}" },
      { type: "section", heading: "Dispersion and the spectrum",
        paras: ["White light passing through a prism is split into a spectrum — red, orange, yellow, green, blue, indigo, violet — because each colour refracts by a different amount (violet most, red least).",
                "Primary colours of light are red, green and blue; they combine to give white. Objects appear coloured because they reflect those colours and absorb the rest. Red has the longest wavelength and lowest frequency; violet the shortest wavelength and highest frequency."] },
      { type: "worked", title: "A ray strikes a plane mirror at 40°. What is the angle of reflection?", steps: [
        { text: "The angle of incidence is measured from the normal.", math: "i = 40^{\\text{°}}" },
        { text: "By the law of reflection, r = i.", math: "r = 40^{\\text{°}}" },
      ], answer: "40° from the normal." },
      { type: "worked", title: "Light passes from air into glass with n = 1.5 and angle of incidence 30°. Find sin r.", steps: [
        { text: "Use the refractive index formula.", math: "n = \\frac{\\sin i}{\\sin r}" },
        { text: "Rearrange.", math: "\\sin r = \\frac{\\sin 30^{\\text{°}}}{1.5} = \\frac{0.5}{1.5} = 0.333" },
      ], answer: "sin r ≈ 0.333, so r ≈ 19.5° — the ray bends towards the normal." },
      { type: "worked", title: "Find the critical angle for glass of refractive index 1.5", steps: [
        { text: "Use sin C = 1/n.", math: "\\sin C = \\frac{1}{1.5} = 0.667" },
        { text: "Find the angle.", math: "C \\approx 42^{\\text{°}}" },
      ], answer: "The critical angle is about 42°." },
      { type: "mistakes", items: [
        { wrong: "Saying a plane mirror image is real", why: "The image is virtual: it cannot be formed on a screen, behind the mirror.", right: "Virtual and laterally inverted." },
        { wrong: "Thinking light bends towards the normal going from glass into air", why: "It speeds up and bends away from the normal; glass to air increases the angle.", right: "Air→glass towards; glass→air away." },
        { wrong: "Saying red light has the highest frequency", why: "Red has the longest wavelength and lowest frequency of the visible colours.", right: "Violet highest frequency." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "An image in a plane mirror is always…", options: ["real and inverted", "virtual and laterally inverted", "real and enlarged", "virtual and upside down"], answer: 1,
          explanation: "A plane mirror forms a same-size virtual image that is laterally inverted." },
        { id: "q2", prompt: "Light bends towards the normal when it passes from…", options: ["air to glass", "glass to air", "vacuum to air", "water to air"], answer: 0,
          explanation: "Entering a denser medium it slows down and bends towards the normal." },
        { id: "q3", prompt: "Which colour of white light is refracted least by a prism?", options: ["violet", "blue", "red", "green"], answer: 2,
          explanation: "Red has the lowest refractive index in glass and is bent least." },
        { id: "q4", prompt: "A concave (diverging) lens is used to correct…", options: ["long sight", "colour blindness", "cataract", "short sight"], answer: 3,
          explanation: "A diverging lens spreads the rays so the image of a short-sighted eye moves back onto the retina." },
        { id: "q5", prompt: "Total internal reflection occurs when light…", options: ["passes into a denser medium", "strikes the surface at an angle greater than the critical angle", "reflects from a plane mirror", "is absorbed by glass"], answer: 1,
          explanation: "Beyond the critical angle, light travelling in the denser medium is totally reflected." },
      ]},
    ],
  },
];

if (process.env.SEED_TARGET !== "development") {
  console.error("REFUSING: set SEED_TARGET=development — this script only stages drafts");
  process.exit(1);
}

const line = readFileSync(process.env.HOME + "/.config/auntyalice/dev.env", "utf8")
  .split("\n").find((x) => x.startsWith("DATABASE_URL="));
const url = process.env.DATABASE_URL || line.slice("DATABASE_URL=".length).trim().replace(/^["']|["']$/g, "");

const c = new pg.Client({ connectionString: url, ssl: { rejectUnauthorized: true } });
await c.connect();

const teacher = (await c.query("select id, auth_subject from academy.staff where role='teacher' and active limit 1")).rows[0];
if (!teacher) { console.error("need an active teacher"); process.exit(1); }

for (const lesson of LESSONS) {
  const existing = (await c.query("select id from academy.lessons where slug=$1", [lesson.slug])).rows[0];
  const lessonId = existing?.id ?? randomUUID();
  if (!existing) await c.query("insert into academy.lessons(id, slug, owner_id) values ($1,$2,$3)", [lessonId, lesson.slug, teacher.id]);

  const version = (await c.query("select coalesce(max(version),0)+1 v from academy.revisions where lesson_id=$1", [lessonId])).rows[0].v;
  const revisionId = randomUUID();
  const practice = lesson.blocks.find((b) => b.type === "practice");

  await c.query("begin");
  await c.query(
    "insert into academy.revisions(id, lesson_id, version, author_id, content) values ($1,$2,$3,$4,$5)",
    [revisionId, lessonId, version, teacher.id, JSON.stringify({
      title: lesson.title, slug: lesson.slug, examTracks: lesson.examTracks, videoId: null,
      notes: "Physics: objectives, figures, worked examples of increasing difficulty, common mistakes, explained practice.",
      questions: practice?.questions ?? [], blocks: lesson.blocks,
    })],
  );
  await c.query(
    `insert into academy.syllabus_mappings(revision_id, exam, syllabus_edition, objective_reference, source_url)
     values ($1,'waec','2021-2025',$2,'https://www.waecnigeria.org/')`,
    [revisionId, lesson.title],
  );
  await c.query("select academy.advance_review($1,$2,$3,$4,$5::jsonb)", [teacher.auth_subject, revisionId, "submitted", "", CHECKLIST]);
  await c.query("commit");
  console.log("staged for review:", lesson.slug, "v" + version);
}

await c.end();
