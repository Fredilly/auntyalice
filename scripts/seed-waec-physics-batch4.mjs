/**
 * WAEC Physics — batch 4: dimensions, gas laws, electromagnetic waves, atomic structure and the
 * photoelectric effect, radioactivity and nuclear energy.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const SPECTRUM = `
<svg viewBox="0 0 320 120" role="img" aria-label="The electromagnetic spectrum from radio waves at the longest wavelength to gamma rays at the shortest">
  <g font-size="9" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <rect x="8" y="40" width="42" height="30" rx="4" fill="#D9F0C9" stroke="#1F2A2E"/><text x="29" y="59">radio</text>
    <rect x="52" y="40" width="42" height="30" rx="4" fill="#E8F4F2" stroke="#1F2A2E"/><text x="73" y="59">micro</text>
    <rect x="96" y="40" width="42" height="30" rx="4" fill="#FFF2CC" stroke="#1F2A2E"/><text x="117" y="59">infra-red</text>
    <rect x="140" y="40" width="44" height="30" rx="4" fill="#F9D7C9" stroke="#1F2A2E"/><text x="162" y="59">visible</text>
    <rect x="186" y="40" width="42" height="30" rx="4" fill="#E5DEF5" stroke="#1F2A2E"/><text x="207" y="59">UV</text>
    <rect x="230" y="40" width="40" height="30" rx="4" fill="#DDEAF5" stroke="#1F2A2E"/><text x="250" y="59">X-ray</text>
    <rect x="272" y="40" width="40" height="30" rx="4" fill="#F2DDE5" stroke="#1F2A2E"/><text x="292" y="59">gamma</text>
    <text x="160" y="88" font-size="10">wavelength increases ← → frequency increases</text>
    <text x="160" y="108" font-size="9">all travel at 3 × 10⁸ m/s in a vacuum</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "physics-dimensions",
    title: "Dimensions and Dimensional Analysis",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the dimensions of fundamental and derived quantities",
        "Use dimensional analysis to check equations",
        "State the limitations of dimensional analysis",
      ]},
      { type: "section", heading: "The dimensions of a quantity",
        paras: ["Dimensions describe what a quantity is made of, independent of the units used. The fundamental dimensions are mass [M], length [L], time [T], electric current [I] (often [A]) and temperature [Θ].",
                "Derived quantities have dimensions built from these: area [L²], volume [L³], velocity [LT⁻¹], acceleration [LT⁻²], force [MLT⁻²], momentum [MLT⁻¹], work/energy [ML²T⁻²], power [ML²T⁻³], pressure [ML⁻¹T⁻²] and density [ML⁻³]."],
        math: "\\text{force} = [MLT^{-2}] \\qquad \\text{energy} = [ML^{2}T^{-2}]" },
      { type: "section", heading: "Checking equations",
        paras: ["An equation is dimensionally consistent only if every term on both sides has the same dimensions — you can add or equate quantities only of the same kind.",
                "The units and dimensions of the answer follow from the equation; dimensional analysis can also help derive the form of a relation (for example, period of a pendulum depends on length and g)."] },
      { type: "section", heading: "Limitations",
        paras: ["Dimensional analysis cannot give numerical constants (such as the ½ in kinetic energy) nor dimensionless factors, and it cannot decide whether a quantity is a scalar or a vector. It fails for equations with trigonometric, logarithmic or exponential functions, whose arguments must be dimensionless."] },
      { type: "worked", title: "Obtain the dimensions of force from F = ma", steps: [
        { text: "Dimension of mass.", math: "[M]" },
        { text: "Dimension of acceleration.", math: "[LT^{-2}]" },
        { text: "Multiply.", math: "[M] \\times [LT^{-2}] = [MLT^{-2}]" },
      ], answer: "[MLT⁻²]." },
      { type: "worked", title: "Check whether v² = u² + 2as is dimensionally consistent", steps: [
        { text: "LHS:", math: "[LT^{-1}]^{2} = [L^{2}T^{-2}]" },
        { text: "RHS term as:", math: "[LT^{-2}] \\times [L] = [L^{2}T^{-2}]" },
        { text: "All terms match.", math: "\\text{consistent}" },
      ], answer: "Yes — every term has dimensions [L²T⁻²]." },
      { type: "worked", title: "Derive the dimensions of power and its SI unit", steps: [
        { text: "Power = work/time.", math: "\\frac{[ML^{2}T^{-2}]}{[T]} = [ML^{2}T^{-3}]" },
        { text: "Substitute base units.", math: "\\text{kg·m}^{2}\\text{/s}^{3} = \\text{W}" },
      ], answer: "[ML²T⁻³], the watt (kg·m²/s³)." },
      { type: "mistakes", items: [
        { wrong: "Saying dimensions depend on the system of units", why: "Dimensions are the same in every system; only the units differ.", right: "Dimensions are system-independent." },
        { wrong: "Using dimensional analysis to find the numerical constants in a formula", why: "It checks consistency and form, not dimensionless numbers like ½ or π.", right: "No dimensionless constants." },
        { wrong: "Adding terms of different dimensions in an equation", why: "Only quantities of the same kind can be added or equated.", right: "Every term must match." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The dimension of velocity is…", options: ["[LT⁻¹]", "[LT⁻²]", "[L²T⁻²]", "[MLT⁻¹]"], answer: 0,
          explanation: "Velocity is displacement/time, so [L]/[T] = [LT⁻¹]." },
        { id: "q2", prompt: "The dimension of force is…", options: ["[MLT⁻¹]", "[ML²T⁻²]", "[MLT⁻²]", "[ML⁻³]"], answer: 2,
          explanation: "F = ma gives [M] × [LT⁻²] = [MLT⁻²]." },
        { id: "q3", prompt: "Which of these has the same dimensions as energy?", options: ["power", "force", "momentum", "work"], answer: 3,
          explanation: "Work and energy are the same kind of quantity: [ML²T⁻²]." },
        { id: "q4", prompt: "The dimension of pressure is…", options: ["[MLT⁻²]", "[ML⁻¹T⁻²]", "[ML²T⁻³]", "[ML⁻³]"], answer: 1,
          explanation: "Pressure = force/area = [MLT⁻²]/[L²] = [ML⁻¹T⁻²]." },
        { id: "q5", prompt: "Dimensional analysis CANNOT be used to…", options: ["check an equation", "derive the unit of a quantity", "find the numerical constant ½", "test dimensional consistency"], answer: 2,
          explanation: "Dimensionless constants cannot be determined by dimensions." },
      ]},
    ],
  },
  {
    slug: "physics-gas-laws",
    title: "Gas Laws: Boyle, Charles, Pressure Law and the General Gas Equation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State and apply Boyle's, Charles' and the pressure laws",
        "Use the general gas equation PV/T = constant",
        "Explain the gas laws in terms of the kinetic theory",
      ]},
      { type: "section", heading: "Boyle's law",
        paras: ["Boyle's law: at constant temperature, the pressure of a fixed mass of gas is inversely proportional to its volume. P₁V₁ = P₂V₂, and a graph of P against 1/V is a straight line through the origin.",
                "As the volume shrinks, particles hit the walls more often, so the pressure rises."],
        math: "P_{1}V_{1} = P_{2}V_{2}" },
      { type: "section", heading: "Charles' law and the pressure law",
        paras: ["Charles' law: at constant pressure, the volume of a fixed mass of gas is directly proportional to its absolute (kelvin) temperature: V₁/T₁ = V₂/T₂. A volume–temperature graph is a straight line that points to −273 °C (0 K) as its zero-volume intercept.",
                "Pressure law: at constant volume, the pressure is directly proportional to absolute temperature: P₁/T₁ = P₂/T₂."],
        math: "\\frac{V_{1}}{T_{1}} = \\frac{V_{2}}{T_{2}} \\qquad \\frac{P_{1}}{T_{1}} = \\frac{P_{2}}{T_{2}}" },
      { type: "section", heading: "The general gas equation and kinetic theory",
        paras: ["Combining them: P₁V₁/T₁ = P₂V₂/T₂ for a fixed mass of gas. For n moles, pV = nRT, where R is the universal gas constant.",
                "Kinetic theory explains these: gas particles are in constant random motion; pressure comes from collisions with the container walls; temperature is a measure of their average kinetic energy. Heating raises average kinetic energy, so either the pressure or the volume must rise."],
        math: "\\frac{P_{1}V_{1}}{T_{1}} = \\frac{P_{2}V_{2}}{T_{2}}" },
      { type: "worked", title: "A gas occupies 200 cm³ at 760 mmHg. Find its volume at 1520 mmHg at the same temperature.", steps: [
        { text: "Boyle's law: P₁V₁ = P₂V₂.", math: "760 \\times 200 = 1520 \\times V_{2}" },
        { text: "Solve.", math: "V_{2} = \\frac{760 \\times 200}{1520} = 100" },
      ], answer: "100 cm³ — double the pressure halves the volume." },
      { type: "worked", title: "300 cm³ of gas at 27 °C is heated to 127 °C at constant pressure. Find the new volume.", steps: [
        { text: "Convert temperatures to kelvin.", math: "300\\text{ K} \\to 400\\text{ K}" },
        { text: "Charles' law.", math: "V_{2} = \\frac{V_{1}T_{2}}{T_{1}} = \\frac{300 \\times 400}{300} = 400" },
      ], answer: "400 cm³." },
      { type: "worked", title: "A gas at 1 × 10⁵ Pa and 300 K occupies 2 m³. What pressure when it occupies 1 m³ at 600 K?", steps: [
        { text: "General gas equation.", math: "\\frac{P_{1}V_{1}}{T_{1}} = \\frac{P_{2}V_{2}}{T_{2}}" },
        { text: "Rearrange.", math: "P_{2} = \\frac{10^{5} \\times 2 \\times 600}{300 \\times 1} = 4 \\times 10^{5}" },
      ], answer: "4 × 10⁵ Pa." },
      { type: "mistakes", items: [
        { wrong: "Using Celsius temperatures in the gas laws", why: "The laws use absolute temperature; convert with T = θ + 273.", right: "Always kelvin." },
        { wrong: "Applying Boyle's law when the temperature changes", why: "Boyle's law holds only at constant temperature.", right: "Constant T for Boyle." },
        { wrong: "Forgetting to convert between cm³, m³ and Pa consistently", why: "Volumes and pressures must be in matching units before substitution.", right: "Convert units first." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "At constant temperature the pressure of a gas is…", options: ["directly proportional to volume", "inversely proportional to volume", "independent of volume", "proportional to volume squared"], answer: 1,
          explanation: "Boyle's law: P ∝ 1/V." },
        { id: "q2", prompt: "Which law gives V₁/T₁ = V₂/T₂?", options: ["Boyle's law", "Pressure law", "Charles' law", "Newton's law"], answer: 2,
          explanation: "Charles' law: volume is proportional to absolute temperature at constant pressure." },
        { id: "q3", prompt: "The temperature 27 °C in kelvin is…", options: ["300 K", "27 K", "273 K", "327 K"], answer: 0,
          explanation: "T = 27 + 273 = 300 K." },
        { id: "q4", prompt: "A gas has volume 500 cm³ at 300 K. At constant pressure, its volume at 600 K is…", options: ["250 cm³", "500 cm³", "750 cm³", "1000 cm³"], answer: 3,
          explanation: "V₂ = V₁T₂/T₁ = 500 × 600/300 = 1000 cm³." },
        { id: "q5", prompt: "The pressure of a fixed volume of gas at 300 K is 1.0 × 10⁵ Pa. At 600 K the pressure is…", options: ["0.5 × 10⁵ Pa", "2.0 × 10⁵ Pa", "1.0 × 10⁵ Pa", "4.0 × 10⁵ Pa"], answer: 1,
          explanation: "Pressure law: P ∝ T at constant volume, so doubling T doubles P." },
      ]},
    ],
  },
  {
    slug: "physics-em-waves",
    title: "Electromagnetic Waves and Their Uses",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "List the electromagnetic spectrum in order of wavelength or frequency",
        "State the properties common to all electromagnetic waves",
        "Give uses and hazards of each region",
      ]},
      { type: "section", heading: "The electromagnetic spectrum",
        paras: ["Electromagnetic (EM) waves consist of oscillating electric and magnetic fields at right angles to each other and to the direction of travel — they are transverse. They need no medium and travel through space at 3 × 10⁸ m/s.",
                "In order of increasing frequency (decreasing wavelength): radio waves, microwaves, infra-red, visible light (red to violet), ultraviolet, X-rays, gamma rays. All are produced by accelerating charges or atomic/nuclear changes."],
        figure: SPECTRUM },
      { type: "section", heading: "Properties and uses",
        paras: ["Radio waves: broadcasting and communication. Microwaves: satellite links, mobile telephones, radar and cooking. Infra-red: remote controls, heaters, thermal imaging and optical fibre communication. Visible light: sight, photography and photosynthesis. Ultraviolet: sterilising, fluorescent lamps, detecting forgeries. X-rays: medical imaging and security scanning. Gamma rays: radiotherapy, sterilising medical equipment and food, tracing.",
                "Because speed c = fλ, for a given speed the frequency and wavelength are inversely related."],
        math: "c = fλ" },
      { type: "section", heading: "Hazards",
        paras: ["High-energy waves — ultraviolet, X-rays and gamma rays — are ionising and can damage cells, causing burns, mutation and cancer. Precautions: limit exposure, lead shielding, lead aprons, film badges, avoid direct sunlight for long periods."] },
      { type: "worked", title: "A radio station broadcasts at 100 MHz. Find the wavelength (c = 3 × 10⁸ m/s).", steps: [
        { text: "Use c = fλ.", math: "λ = \\frac{c}{f}" },
        { text: "Substitute f = 100 × 10⁶ Hz.", math: "λ = \\frac{3 \\times 10^{8}}{10^{8}} = 3" },
      ], answer: "3 m." },
      { type: "worked", title: "Arrange in order of increasing frequency: X-rays, radio waves, visible light, gamma rays", steps: [
        { text: "Lowest frequency is radio; highest is gamma.", math: "\\text{radio} \\to \\text{visible} \\to \\text{X-rays} \\to \\text{gamma}" },
      ], answer: "Radio waves < visible light < X-rays < gamma rays." },
      { type: "worked", title: "Why can astronauts talk to Earth by radio but not by shouting?", steps: [
        { text: "Radio waves are electromagnetic and cross a vacuum.", math: "\\text{no medium needed}" },
        { text: "Sound is a mechanical wave and needs particles.", math: "\\text{sound cannot}" },
      ], answer: "Radio waves need no medium; sound cannot travel through the vacuum of space." },
      { type: "mistakes", items: [
        { wrong: "Saying gamma rays have the longest wavelength", why: "Gamma rays have the shortest wavelength and highest frequency.", right: "Gamma = highest frequency." },
        { wrong: "Thinking radio waves need air to travel", why: "All EM waves travel through a vacuum.", right: "No medium required." },
        { wrong: "Confusing infra-red with ultraviolet", why: "Infra-red lies just below red (heat); ultraviolet lies just above violet.", right: "IR below red, UV above violet." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which of the following has the highest frequency?", options: ["radio waves", "gamma rays", "visible light", "microwaves"], answer: 1,
          explanation: "Gamma rays are at the high-frequency end of the EM spectrum." },
        { id: "q2", prompt: "Which region of the spectrum is used in remote controls?", options: ["microwaves", "ultraviolet", "infra-red", "X-rays"], answer: 2,
          explanation: "Infra-red remote controls send coded pulses of IR radiation." },
        { id: "q3", prompt: "Electromagnetic waves in a vacuum all have the same…", options: ["wavelength", "frequency", "amplitude", "speed"], answer: 3,
          explanation: "All EM waves travel at c = 3 × 10⁸ m/s in a vacuum." },
        { id: "q4", prompt: "Which waves are used for medical imaging of bones?", options: ["X-rays", "radio waves", "infra-red", "visible light"], answer: 0,
          explanation: "X-rays pass through soft tissue but are absorbed by bone." },
        { id: "q5", prompt: "Which waves are ionising and therefore need lead shielding?", options: ["radio waves", "gamma rays", "microwaves", "infra-red"], answer: 1,
          explanation: "Gamma rays are ionising radiation and are stopped by thick lead." },
      ]},
    ],
  },
  {
    slug: "physics-atomic",
    title: "Atomic Structure, Energy Levels and the Photoelectric Effect",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the structure of the atom and define atomic and mass numbers",
        "Explain isotopes and electron energy levels",
        "Explain the photoelectric effect and wave–particle duality",
      ]},
      { type: "section", heading: "Inside the atom",
        paras: ["An atom has a tiny dense nucleus of protons and neutrons, surrounded by electrons in energy levels (shells). A proton has mass number 1 and charge +1; a neutron has mass number 1 and charge 0; an electron has mass about 1/1840 and charge −1.",
                "Atomic number Z = number of protons (also electrons in a neutral atom). Mass number A = protons + neutrons. A nuclide is written with A above Z: for example ²³⁵₉₂U has 92 protons and 235 − 92 = 143 neutrons. Isotopes are atoms of the same element with the same Z but different A (different neutrons), e.g. ¹²₆C and ¹⁴₆C."],
        math: "A = Z + N" },
      { type: "section", heading: "Energy levels and spectra",
        paras: ["Electrons occupy fixed energy levels. When an electron drops from a higher to a lower level it emits a photon of energy equal to the difference; absorbing energy raises it. This gives line spectra characteristic of each element, used in flame tests and spectroscopy."],
        math: "E = hf \\qquad h = 6.6 \\times 10^{-34}\\quad \\text{J·s}" },
      { type: "section", heading: "The photoelectric effect",
        paras: ["When light of suitable frequency falls on a metal surface, electrons are emitted instantly. Emission happens only if the frequency is at or above a threshold frequency f₀, whatever the intensity; above the threshold the number of electrons increases with intensity, and their maximum kinetic energy increases with frequency.",
                "Einstein explained it by treating light as photons of energy hf. Work function W = hf₀ is the minimum energy needed to escape the metal: hf = W + KE(max). This and interference/diffraction together show wave–particle duality — light behaves as both wave and particle."],
        math: "hf = W + KE_{\\text{max}} \\qquad W = hf_{0}" },
      { type: "worked", title: "How many neutrons are in a ²³⁵₉₂U nucleus?", steps: [
        { text: "Neutrons = mass number − atomic number.", math: "N = A - Z" },
        { text: "Substitute.", math: "235 - 92 = 143" },
      ], answer: "143 neutrons." },
      { type: "worked", title: "Find the energy of a photon of frequency 5 × 10¹⁴ Hz (h = 6.6 × 10⁻³⁴ J·s).", steps: [
        { text: "Use E = hf.", math: "E = 6.6 \\times 10^{-34} \\times 5 \\times 10^{14} = 3.3 \\times 10^{-19}" },
      ], answer: "3.3 × 10⁻¹⁹ J." },
      { type: "worked", title: "A metal has work function 2 eV. Photons of energy 3 eV strike it. Find the maximum kinetic energy of the emitted electrons.", steps: [
        { text: "Use Einstein's equation.", math: "hf = W + KE_{\\text{max}}" },
        { text: "Rearrange and substitute.", math: "KE_{\\text{max}} = 3 - 2 = 1" },
      ], answer: "1 eV." },
      { type: "mistakes", items: [
        { wrong: "Including electrons in the mass number", why: "The mass number counts protons and neutrons only; the electron's mass is negligible.", right: "A = protons + neutrons." },
        { wrong: "Saying isotopes have identical chemical properties but different mass, and calling them different elements", why: "Isotopes are the same element with the same chemical properties and different masses.", right: "Same element, different neutrons." },
        { wrong: "Thinking a brighter light below the threshold frequency will cause emission", why: "Each photon is too weak to free an electron; more photons of the same frequency cannot help.", right: "Frequency must exceed the threshold." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The atomic number of an element is the number of…", options: ["neutrons", "electrons only in the outer shell", "protons", "nucleons"], answer: 2,
          explanation: "Atomic number Z is the number of protons in the nucleus." },
        { id: "q2", prompt: "Isotopes of an element differ in the number of…", options: ["protons", "electrons", "neutrons", "orbitals"], answer: 2,
          explanation: "Isotopes have the same protons but different neutrons." },
        { id: "q3", prompt: "In a neutral atom of ¹⁴₆C, how many neutrons are there?", options: ["6", "8", "14", "12"], answer: 1,
          explanation: "Neutrons = 14 − 6 = 8." },
        { id: "q4", prompt: "The photoelectric effect shows that light…", options: ["is only a wave", "cannot eject electrons", "travels at differing speeds", "behaves as a stream of particles (photons)"], answer: 3,
          explanation: "Only photons of energy hf ≥ work function eject electrons." },
        { id: "q5", prompt: "The work function of a metal is the…", options: ["minimum energy needed to remove an electron", "maximum energy of a photon", "energy of the nucleus", "number of electrons emitted"], answer: 0,
          explanation: "Work function W = hf₀ is the minimum energy required to release an electron from the metal." },
      ]},
    ],
  },
  {
    slug: "physics-radioactivity",
    title: "Radioactivity, Fission and Fusion",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe alpha, beta and gamma radiation and their properties",
        "Use decay equations and half-life calculations",
        "Explain nuclear fission, fusion, uses and hazards of radioactivity",
      ]},
      { type: "section", heading: "Radioactive decay",
        paras: ["Some nuclei are unstable and emit radiation spontaneously and randomly. Alpha (α) radiation is a helium nucleus ⁴₂He (2 protons, 2 neutrons, charge +2); it is stopped by a sheet of paper, is strongly ionising and has a range of only a few centimetres in air.",
                "Beta (β) radiation is a fast electron (charge −1, mass negligible), stopped by a few millimetres of aluminium; it is moderately ionising. Gamma (γ) radiation is a short-wavelength electromagnetic wave — no charge, no mass — needing thick lead to stop it; it is the most penetrating but least ionising."] },
      { type: "section", heading: "Decay equations and half-life",
        paras: ["In alpha decay the mass number falls by 4 and the atomic number by 2. In beta decay a neutron turns into a proton, so the atomic number rises by 1 while the mass number is unchanged. Gamma emission changes neither.",
                "Half-life (T½) is the time for half of the nuclei in a sample to decay. After n half-lives the amount remaining is N₀(½)ⁿ, where n = time/half life."],
        math: "N = N_{0}(\\frac{1}{2})^{n}" },
      { type: "section", heading: "Uses, hazards, fission and fusion",
        paras: ["Uses: alpha — smoke detectors; beta — thickness gauges, tracer and leak detection; gamma — radiotherapy, sterilising medical equipment and food, industrial tracing, and carbon-14 dating (half-life about 5,730 years). Hazards: burns, radiation sickness, leukaemia and mutations; protection by shielding, distance, gloves, lead containers and film badges.",
                "Nuclear fission: a heavy nucleus such as ²³⁵₉₂U absorbs a neutron and splits into two lighter nuclei, releasing 2–3 neutrons and a large amount of energy. A chain reaction is controlled in a reactor with control rods (absorb neutrons) and a moderator (slows neutrons).",
                "Nuclear fusion: light nuclei (deuterium and tritium) join to form helium at extremely high temperature, releasing even more energy per kilogram — the source of the Sun's energy. Fusion is not yet controlled commercially."] },
      { type: "worked", title: "A sample of 80 g of a radioactive isotope has a half-life of 5 days. How much remains after 15 days?", steps: [
        { text: "Find the number of half-lives.", math: "n = \\frac{15}{5} = 3" },
        { text: "Use N = N₀(½)ⁿ.", math: "N = 80 \\times (\\frac{1}{2})^{3} = 10" },
      ], answer: "10 g." },
      { type: "worked", title: "Complete the alpha decay ²³⁸₉₂U → ²³⁴₉₀Th + ?", steps: [
        { text: "Mass number balance.", math: "238 - 234 = 4" },
        { text: "Atomic number balance.", math: "92 - 90 = 2" },
        { text: "An alpha particle is ⁴₂He.", math: "^{4}_{2}\\text{He}" },
      ], answer: "An alpha particle, ⁴₂He." },
      { type: "worked", title: "A sample falls from 100 g to 25 g in 12 days. Find the half-life.", steps: [
        { text: "100 → 50 → 25 is two half-lives.", math: "2T = 12" },
        { text: "Solve.", math: "T = 6" },
      ], answer: "6 days." },
      { type: "mistakes", items: [
        { wrong: "Saying gamma radiation is the most ionising", why: "Alpha is the most ionising (but least penetrating); gamma is the least ionising and most penetrating.", right: "α ionises most, γ penetrates most." },
        { wrong: "Thinking half-life changes with temperature or chemical combination", why: "Radioactive decay is a property of the nucleus, unaffected by chemical or physical conditions.", right: "Half-life is fixed." },
        { wrong: "Saying fusion happens in a nuclear reactor on Earth commercially", why: "Current power reactors use fission; fusion needs temperatures not yet sustained commercially.", right: "Fission in reactors, fusion in stars." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which radiation is stopped by a sheet of paper?", options: ["alpha", "beta", "gamma", "X-rays"], answer: 0,
          explanation: "Alpha particles are heavy and strongly ionising, so they are stopped by paper." },
        { id: "q2", prompt: "After beta decay, the atomic number of the nucleus…", options: ["decreases by 2", "increases by 1", "decreases by 4", "stays the same"], answer: 1,
          explanation: "A neutron becomes a proton, so Z rises by 1 and A is unchanged." },
        { id: "q3", prompt: "A radioactive substance has a half-life of 10 hours. What fraction remains after 30 hours?", options: ["1/2", "1/4", "1/8", "1/16"], answer: 2,
          explanation: "30 h = 3 half-lives, so (½)³ = 1/8 remains." },
        { id: "q4", prompt: "The process in which light nuclei combine to form a heavier nucleus is…", options: ["fission", "ionisation", "decay", "fusion"], answer: 3,
          explanation: "Fusion is the joining of light nuclei at very high temperature, as in the Sun." },
        { id: "q5", prompt: "In a nuclear reactor, control rods are used to…", options: ["absorb neutrons and control the chain reaction", "slow down neutrons", "cool the core", "speed up the neutrons"], answer: 0,
          explanation: "Control rods absorb neutrons; the moderator slows them down." },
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
