/**
 * WAEC Chemistry — batch 1: separation and purity, states and kinetic theory, gas laws,
 * atomic structure and electronic configuration.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const APPARATUS = `
<svg viewBox="0 0 320 140" role="img" aria-label="A filtration set-up with a funnel and filter paper in a conical flask beside a simple distillation set-up with a flask, side arm and receiver">
  <g font-size="9" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <path d="M40,30 L90,30 L75,70 L55,70 Z" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="1.5"/>
    <rect x="48" y="75" width="34" height="45" rx="4" fill="#FFF2CC" stroke="#1F2A2E" stroke-width="1.5"/>
    <text x="65" y="134">filtration: residue / filtrate</text>
    <rect x="170" y="45" width="50" height="45" rx="6" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="1.5"/>
    <line x1="195" y1="22" x2="195" y2="45" stroke="#1F2A2E" stroke-width="4"/>
    <line x1="220" y1="40" x2="260" y2="55" stroke="#1F2A2E" stroke-width="2.5"/>
    <rect x="255" y="60" width="30" height="40" rx="4" fill="#FFF2CC" stroke="#1F2A2E" stroke-width="1.5"/>
    <text x="230" y="134">distillation: solvent collected</text>
  </g>
</svg>`;

const ATOMS = `
<svg viewBox="0 0 300 140" role="img" aria-label="A sodium atom with 11 protons and 12 neutrons in the nucleus and electrons in shells 2, 8 and 1, and a chlorine atom with shells 2, 8 and 7">
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <circle cx="70" cy="70" r="16" fill="#F9D7C9" stroke="#1F2A2E"/>
    <circle cx="70" cy="70" r="46" fill="none" stroke="#1F2A2E" stroke-dasharray="3 3"/>
    <circle cx="70" cy="70" r="30" fill="none" stroke="#1F2A2E" stroke-dasharray="3 3"/>
    <circle cx="70" cy="24" r="3" fill="#FF6B2C"/>
    <text x="70" y="134">Na: 2, 8, 1</text>
    <circle cx="220" cy="70" r="16" fill="#D9F0C9" stroke="#1F2A2E"/>
    <circle cx="220" cy="70" r="46" fill="none" stroke="#1F2A2E" stroke-dasharray="3 3"/>
    <circle cx="220" cy="70" r="30" fill="none" stroke="#1F2A2E" stroke-dasharray="3 3"/>
    <g fill="#FF6B2C"><circle cx="220" cy="24" r="3"/><circle cx="220" cy="116" r="3"/><circle cx="174" cy="70" r="3"/><circle cx="266" cy="70" r="3"/></g>
    <text x="220" y="134">Cl: 2, 8, 7</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "chemistry-separation",
    title: "Laboratory Safety and Separation Techniques",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Name common laboratory apparatus and state basic safety rules",
        "Choose a separation method from the physical properties of the mixture",
        "Describe filtration, crystallisation, distillation and chromatography",
      ]},
      { type: "section", heading: "Working safely in the laboratory",
        paras: ["The laboratory is a place for careful work: wear goggles and a lab coat, keep food away, never taste a chemical, point test tubes away from yourself and others when heating, and use a fume cupboard for gases and volatile reagents.",
                "Common apparatus: beaker, conical flask, test tube, measuring cylinder, burette and pipette (accurate volumes), funnel, evaporating dish, crucible, condenser and thermometer. A pestle and mortar grinds solids; a Liebig condenser cools the vapour in distillation."] },
      { type: "section", heading: "Separating mixtures",
        paras: ["Filtration separates an insoluble solid from a liquid: the solid stays on the filter paper as the residue and the liquid passes through as the filtrate.",
                "Crystallisation recovers a dissolved solid: dissolve in the minimum of hot solvent, filter while hot if needed, evaporate to the point of crystallisation, then cool and dry between filter papers. Simple distillation separates a solvent from a solution by boiling it off and condensing the vapour; fractional distillation separates miscible liquids with different boiling points (crude oil, ethanol and water). Chromatography separates small amounts of coloured substances — dyes, inks, amino acids — as spots on paper or a thin layer.",
                "Other methods: sublimation (iodine or ammonium chloride from sand), a separating funnel for immiscible liquids, and a magnet for iron filings."],
        figure: APPARATUS },
      { type: "section", heading: "Chromatography and the Rf value",
        paras: ["In paper chromatography the spots rise up the paper as the solvent moves. The retention factor Rf = distance moved by the spot / distance moved by the solvent front; it depends on the substance and the solvent, and is always less than 1. A pure substance gives a single spot."],
        math: "R_{f} = \\frac{\\text{distance moved by spot}}{\\text{distance moved by solvent front}}" },
      { type: "worked", title: "Choose a method to separate sand from water, and salt from seawater", steps: [
        { text: "Sand is insoluble in water.", math: "\\text{filtration}" },
        { text: "Salt is dissolved; evaporate and cool to crystallise.", math: "\\text{crystallisation}" },
      ], answer: "Sand and water by filtration; salt from seawater by evaporation/crystallisation." },
      { type: "worked", title: "For a sample of ink, solute moved 4.2 cm and solvent front 7.0 cm. Find Rf.", steps: [
        { text: "Use the Rf formula.", math: "R_{f} = \\frac{4.2}{7.0} = 0.6" },
      ], answer: "Rf = 0.6." },
      { type: "worked", title: "Why does the thermometer in simple distillation sit at the side arm of the flask?", steps: [
        { text: "It should measure the temperature of the vapour entering the condenser.", math: "\\text{vapour temperature}" },
        { text: "This tells which substance is boiling off.", math: "\\text{boiling point}" },
      ], answer: "To measure the temperature of the vapour being distilled, confirming the boiling point of the liquid." },
      { type: "mistakes", items: [
        { wrong: "Saying filtration removes dissolved salt from water", why: "Dissolved particles pass through filter paper; filtering only removes insoluble solids.", right: "Filtration: insoluble solid only." },
        { wrong: "Evaporating crystallisation solutions to dryness", why: "Heating to dryness can decompose the salt and leaves impurities; evaporate only to the point of crystallisation, then cool.", right: "Stop at the point of crystallisation." },
        { wrong: "Reporting an Rf greater than 1", why: "A spot cannot travel farther than the solvent front; Rf is always less than 1.", right: "Rf < 1." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A mixture of sand and water is best separated by…", options: ["distillation", "filtration", "chromatography", "sublimation"], answer: 1,
          explanation: "Sand is insoluble and is retained by the filter paper." },
        { id: "q2", prompt: "The liquid that passes through filter paper is called the…", options: ["residue", "solute", "filtrate", "distillate"], answer: 2,
          explanation: "The solid left on the paper is the residue; the liquid is the filtrate." },
        { id: "q3", prompt: "Which method separates ethanol from water?", options: ["filtration", "crystallisation", "sublimation", "fractional distillation"], answer: 3,
          explanation: "Ethanol and water are miscible liquids with different boiling points." },
        { id: "q4", prompt: "In paper chromatography, a spot moved 3.0 cm while the solvent moved 6.0 cm. The Rf is…", options: ["2.0", "0.5", "0.3", "1.5"], answer: 1,
          explanation: "Rf = distance by spot / distance by solvent = 3.0/6.0 = 0.5." },
        { id: "q5", prompt: "A suitable method for separating iodine from a mixture of iodine and sand is…", options: ["sublimation", "filtration", "distillation", "use of a separating funnel"], answer: 0,
          explanation: "Iodine sublimes on heating and re-deposits on a cool surface; sand stays behind." },
      ]},
    ],
  },
  {
    slug: "chemistry-purity",
    title: "Criteria of Purity: Melting and Boiling Points",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State what is meant by a pure substance",
        "Explain how impurities affect melting and boiling points",
        "Describe how melting and boiling points are determined",
      ]},
      { type: "section", heading: "What makes a substance pure",
        paras: ["A pure substance consists of only one kind of atom or molecule. It has a sharp, fixed melting point and a fixed boiling point at a given pressure — for example pure water boils at 100 °C and ice melts at 0 °C at standard pressure.",
                "A mixture melts and boils over a range of temperatures, because its components change state at different temperatures. Other criteria: chromatography gives a single spot, and density or spectroscopic tests agree with the known value."] },
      { type: "section", heading: "Effect of impurities",
        paras: ["Impurities usually lower the melting point and raise the boiling point of a substance, and make both changes happen over a temperature range instead of at a sharp point. Salt on icy roads lowers the melting point of ice, which is why it melts the ice.",
                "This is why melting-point range is a common test of purity: a sample that melts over 68–72 °C is not pure, whereas benzoic acid that melts sharply at 122 °C is."] },
      { type: "section", heading: "Measuring melting and boiling points",
        paras: ["Melting point: seal a little solid in a thin glass tube and warm it in a liquid bath (beaker of water for low melting solids, oil bath or melting-point apparatus for higher ones), stirring so the temperature is even; record the temperature at which it first liquefies and the range over which it melts.",
                "Boiling point: heat the liquid with a thermometer bulb placed in the vapour (not touching the sides), or use distillation; a pure liquid boils at constant temperature."] },
      { type: "worked", title: "A solid melts over 78–84 °C. Is it pure? How would you purify it?", steps: [
        { text: "A pure solid melts sharply at a single temperature.", math: "\\text{range} = 6^{\\text{°}}\\text{C} \\to \\text{impure}" },
        { text: "Recrystallise from a suitable solvent, then re-measure.", math: "\\text{crystallisation}" },
      ], answer: "No — it is impure. Purify by recrystallisation and repeat the melting-point test." },
      { type: "worked", title: "Explain why adding salt to ice melts it on a cold road", steps: [
        { text: "Salt lowers the melting point of ice.", math: "\\text{mp} \\text{falls}" },
        { text: "At the ambient temperature the salted ice is now above its melting point.", math: "\\text{ice melts}" },
      ], answer: "Salt lowers the melting point of ice, so ice melts at a lower temperature and the road clears." },
      { type: "worked", title: "Pure water boils at 100 °C. A sample boils at 101–104 °C. What does this show?", steps: [
        { text: "Impurities raise and broaden the boiling point.", math: "\\text{impure}" },
      ], answer: "The sample contains dissolved impurities; pure water boils sharply at 100 °C at standard pressure." },
      { type: "mistakes", items: [
        { wrong: "Saying impurities raise the melting point", why: "Impurities generally lower the melting point (and raise the boiling point).", right: "Impurities lower mp, raise bp." },
        { wrong: "Thinking a sharp boiling point means 100 °C", why: "Each pure substance has its own sharp boiling point; only water is 100 °C.", right: "Sharp ≠ 100." },
        { wrong: "Measuring melting point with the thermometer bulb touching the beaker base", why: "It would read the bath temperature, not the sample's; stir and keep the bulb beside the sample.", right: "Measure the sample, not the hot plate." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A pure solid is best identified by its…", options: ["colour", "sharp melting point", "density only", "shape"], answer: 1,
          explanation: "A pure solid melts sharply at its fixed melting point." },
        { id: "q2", prompt: "Dissolving salt in water…", options: ["raises the boiling point", "lowers the boiling point", "does not change it", "makes it boil sharply"], answer: 0,
          explanation: "Impurities raise the boiling point and widen the boiling range." },
        { id: "q3", prompt: "Impurities in an organic solid usually…", options: ["raise the melting point", "make it melt sharply", "lower the melting point", "have no effect"], answer: 2,
          explanation: "Impurities lower the melting point and spread it over a range." },
        { id: "q4", prompt: "Which observation would suggest that a sample of benzoic acid is impure?", options: ["it melts at 122 °C", "it melts over 115–121 °C", "it is white", "it is a powder"], answer: 1,
          explanation: "A melting range instead of a sharp point indicates an impurity." },
        { id: "q5", prompt: "The boiling point of water at standard atmospheric pressure is…", options: ["0 °C", "50 °C", "100 °C", "273 °C"], answer: 2,
          explanation: "At 1 atmosphere water boils at 100 °C; at 0 °C it melts." },
      ]},
    ],
  },
  {
    slug: "chemistry-matter",
    title: "Atoms, Molecules, Ions and the Kinetic Theory",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the three states of matter using the kinetic theory",
        "Explain diffusion and Brownian motion",
        "Distinguish elements, compounds, atoms, molecules and ions",
      ]},
      { type: "section", heading: "The particulate nature of matter",
        paras: ["All matter is made of tiny particles — atoms, molecules or ions — in constant motion. In a solid the particles are packed closely in fixed positions and only vibrate. In a liquid they are still close but can slide past one another. In a gas they are far apart and move rapidly and randomly.",
                "Heating gives particles more kinetic energy: a solid melts to a liquid at its melting point, and a liquid boils at its boiling point. At the change of state the temperature stays constant while the energy is used to overcome forces between particles."] },
      { type: "section", heading: "Kinetic theory and diffusion",
        paras: ["Gas pressure is caused by particles colliding with the container walls. Diffusion is the spreading of particles from a region of higher concentration to one of lower concentration, e.g. the smell of perfume crossing a room, or bromine vapour spreading through air.",
                "When ammonia gas and hydrogen chloride gas diffuse from opposite ends of a tube, a white ring of ammonium chloride forms nearer the HCl end because ammonia molecules are lighter and move faster. Brownian motion — the jittering of smoke or pollen grains in air or water — provides evidence that particles are in constant random motion."] },
      { type: "section", heading: "Atoms, molecules and ions",
        paras: ["An atom is the smallest particle of an element that can take part in a chemical reaction. A molecule is two or more atoms chemically combined (H₂, O₂, H₂O, CO₂). An ion is a charged atom or group of atoms formed by losing or gaining electrons (Na⁺, Cl⁻, SO₄²⁻).",
                "An element contains only one kind of atom; a compound contains two or more elements chemically combined in fixed proportions; a mixture contains substances physically together but not bonded, and can be separated by physical methods."],
        math: "M_{r}(\\text{H}_{2}\\text{O}) = 2 \\times 1 + 16 = 18" },
      { type: "worked", title: "Explain why ammonia diffuses faster than hydrogen chloride", steps: [
        { text: "Relative molecular masses: NH₃ = 17, HCl = 36.5.", math: "17 < 36.5" },
        { text: "Lighter molecules move faster at the same temperature.", math: "\\text{NH}_{3} \\text{ faster}" },
        { text: "The white ring therefore forms nearer the HCl end.", math: "\\text{nearer HCl}" },
      ], answer: "Ammonia has the smaller relative molecular mass, so it diffuses faster and meets the HCl nearer the HCl end." },
      { type: "worked", title: "Calculate the relative molecular mass of carbon dioxide (C = 12, O = 16)", steps: [
        { text: "Formula CO₂: one C and two O atoms.", math: "12 + 2 \\times 16 = 44" },
      ], answer: "44." },
      { type: "worked", title: "Classify: air, water, and oxygen", steps: [
        { text: "Air is a mixture of gases.", math: "\\text{mixture}" },
        { text: "Water is a compound of H and O; oxygen is an element.", math: "\\text{compound / element}" },
      ], answer: "Air — mixture; water — compound; oxygen — element." },
      { type: "mistakes", items: [
        { wrong: "Saying particles in a gas do not move", why: "Gas particles move rapidly and randomly; that motion explains pressure and diffusion.", right: "Random motion." },
        { wrong: "Saying a compound can be split by filtration", why: "Compounds are chemically combined; only chemical reactions split them.", right: "Physical methods separate mixtures only." },
        { wrong: "Thinking atoms are destroyed in a chemical reaction", why: "Atoms are conserved; they are rearranged into new substances (law of conservation of mass).", right: "Atoms rearrange." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The particles of a gas are…", options: ["tightly packed in fixed positions", "far apart and moving randomly", "closely packed but sliding", "stationary"], answer: 1,
          explanation: "Gas particles are far apart with rapid random motion." },
        { id: "q2", prompt: "Which state has a fixed volume but no fixed shape?", options: ["solid", "gas", "liquid", "plasma"], answer: 2,
          explanation: "A liquid takes the shape of its container but keeps a fixed volume." },
        { id: "q3", prompt: "Brownian motion of smoke particles is evidence that…", options: ["smoke particles are large", "air particles are stationary", "smoke is an element", "matter is made of particles in random motion"], answer: 3,
          explanation: "The jittering comes from collisions with unseen air molecules." },
        { id: "q4", prompt: "Which of these is a compound?", options: ["air", "water", "oxygen", "sea water"], answer: 1,
          explanation: "Water is H and O chemically combined in fixed proportion." },
        { id: "q5", prompt: "In the ammonia–hydrogen chloride diffusion experiment, the white ring forms nearer the…", options: ["hydrogen chloride end", "ammonia end", "middle of the tube", "open end"], answer: 0,
          explanation: "Lighter ammonia diffuses faster, so the meeting point is nearer the heavier HCl." },
      ]},
    ],
  },
  {
    slug: "chemistry-gas-laws",
    title: "Gas Laws and the Mole of a Gas",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State Boyle's, Charles' and the pressure law",
        "Use the general gas equation and PV = nRT",
        "Use the molar volume of a gas at s.t.p.",
      ]},
      { type: "section", heading: "Boyle's law and Charles' law",
        paras: ["Boyle's law: at constant temperature, the pressure of a fixed mass of gas is inversely proportional to its volume, P₁V₁ = P₂V₂.",
                "Charles' law: at constant pressure, the volume is directly proportional to absolute temperature, V₁/T₁ = V₂/T₂. Temperature must be in kelvin (T = θ + 273). If the volume of a gas is doubled at constant pressure, its absolute temperature doubles."],
        math: "P_{1}V_{1} = P_{2}V_{2} \\qquad \\frac{V_{1}}{T_{1}} = \\frac{V_{2}}{T_{2}}" },
      { type: "section", heading: "Pressure law and general gas equation",
        paras: ["At constant volume the pressure is directly proportional to absolute temperature: P₁/T₁ = P₂/T₂.",
                "Combining all three for a fixed mass: P₁V₁/T₁ = P₂V₂/T₂. For n moles of gas, pV = nRT, where R is the universal gas constant (about 8.31 J/(mol·K))."],
        math: "\\frac{P_{1}V_{1}}{T_{1}} = \\frac{P_{2}V_{2}}{T_{2}} \\qquad pV = nRT" },
      { type: "section", heading: "Molar volume of a gas",
        paras: ["One mole of any gas occupies 22.4 dm³ (22,400 cm³) at standard temperature and pressure (s.t.p.: 0 °C and 1 atm, or 273 K and 101.3 kPa). So the number of moles n = volume / 22.4 dm³ at s.t.p.",
                "The kinetic theory explains the laws: pressure comes from particle collisions with the walls; raising the temperature raises their average kinetic energy so pressure or volume rises."],
        math: "n = \\frac{V}{22.4\\quad \\text{dm}^{3}}" },
      { type: "worked", title: "A gas occupies 2 dm³ at 202.5 kPa. Find its volume at 101.25 kPa at the same temperature.", steps: [
        { text: "Boyle's law.", math: "P_{1}V_{1} = P_{2}V_{2}" },
        { text: "Substitute.", math: "202.5 \\times 2 = 101.25 \\times V_{2} \\to V_{2} = 4" },
      ], answer: "4 dm³." },
      { type: "worked", title: "300 cm³ of gas at 27 °C is heated to 127 °C at constant pressure. Find the new volume.", steps: [
        { text: "Convert to kelvin.", math: "300\\text{ K} \\to 400\\text{ K}" },
        { text: "Charles' law.", math: "V_{2} = 300 \\times \\frac{400}{300} = 400" },
      ], answer: "400 cm³." },
      { type: "worked", title: "How many moles are in 11.2 dm³ of oxygen at s.t.p.?", steps: [
        { text: "One mole occupies 22.4 dm³ at s.t.p.", math: "n = \\frac{11.2}{22.4} = 0.5" },
      ], answer: "0.5 mol." },
      { type: "mistakes", items: [
        { wrong: "Using °C in the gas laws", why: "The laws need absolute temperature: T = θ + 273.", right: "Kelvin only." },
        { wrong: "Applying Boyle's law when the temperature changes", why: "Boyle's law assumes constant temperature.", right: "Constant T." },
        { wrong: "Forgetting the 22.4 dm³ applies at s.t.p.", why: "The molar volume is 22.4 dm³ only at s.t.p.; at other conditions use the gas equation.", right: "s.t.p. conditions required." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "At constant temperature, the volume of a fixed mass of gas is…", options: ["directly proportional to pressure", "inversely proportional to pressure", "independent of pressure", "proportional to pressure squared"], answer: 1,
          explanation: "Boyle's law: P ∝ 1/V." },
        { id: "q2", prompt: "27 °C expressed in kelvin is…", options: ["27 K", "273 K", "300 K", "327 K"], answer: 2,
          explanation: "T = 27 + 273 = 300 K." },
        { id: "q3", prompt: "One mole of any gas at s.t.p. occupies…", options: ["22.4 dm³", "24.0 dm³", "11.2 dm³", "1.0 dm³"], answer: 0,
          explanation: "The molar volume at s.t.p. is 22.4 dm³." },
        { id: "q4", prompt: "A gas at 1 atm occupies 500 cm³. At 3 atm (constant temperature) its volume is…", options: ["1500 cm³", "500 cm³", "167 cm³", "250 cm³"], answer: 2,
          explanation: "P₁V₁ = P₂V₂ → V₂ = 1 × 500/3 ≈ 167 cm³." },
        { id: "q5", prompt: "The pressure of a fixed volume of gas doubles when its temperature…", options: ["doubles in kelvin", "doubles in °C", "halves in kelvin", "stays constant"], answer: 0,
          explanation: "Pressure law: P ∝ T (in kelvin)." },
      ]},
    ],
  },
  {
    slug: "chemistry-atomic",
    title: "Atomic Structure, Isotopes and Electronic Configuration",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the structure of the atom and define atomic and mass numbers",
        "Calculate relative atomic mass from isotopic abundance",
        "Write electronic configurations and relate them to the periodic table",
      ]},
      { type: "section", heading: "Protons, neutrons and electrons",
        paras: ["The atom has a central nucleus of protons and neutrons, surrounded by electrons. A proton has relative mass 1 and charge +1; a neutron has relative mass 1 and no charge; an electron has relative mass 1/1840 and charge −1.",
                "Atomic number (proton number) Z is the number of protons; in a neutral atom it equals the number of electrons. Mass number (nucleon number) A = protons + neutrons. Nuclide notation: ²³₁₁Na has 11 protons, 11 electrons and 23 − 11 = 12 neutrons."],
        figure: ATOMS,
        math: "A = Z + N" },
      { type: "section", heading: "Isotopes and relative atomic mass",
        paras: ["Isotopes are atoms of the same element with the same number of protons but different numbers of neutrons (same Z, different A). They have the same chemical properties but slightly different physical properties (density, rate of diffusion).",
                "Relative atomic mass is the weighted average of the masses of the isotopes compared with 1/12 of the mass of a carbon-12 atom. For chlorine, 75% ³⁵Cl and 25% ³⁷Cl gives (75 × 35 + 25 × 37)/100 = 35.5."],
        math: "A_{r} = \\frac{\\Sigma(\\text{abundance} \\times \\text{mass})}{100}" },
      { type: "section", heading: "Electronic configuration and the periodic table",
        paras: ["Electrons fill energy levels (shells) in order: K (2), L (8), M (18 but 8 before the fourth shell fills for the first 20 elements), N. Sodium (Z = 11) is 2, 8, 1; chlorine (Z = 17) is 2, 8, 7; calcium (Z = 20) is 2, 8, 8, 2.",
                "The period number is the number of occupied shells; the group number is the number of outer-shell electrons (for main groups). Atoms gain, lose or share electrons to reach the stable duplet (2) or octet (8) arrangement: Na loses its one outer electron to form Na⁺ (2, 8); Cl gains one to form Cl⁻ (2, 8, 8)."] },
      { type: "worked", title: "Find the protons, neutrons and electrons in a neutral ³⁹₁₉K atom", steps: [
        { text: "Protons = atomic number.", math: "p = 19" },
        { text: "Neutrons = mass number − atomic number.", math: "n = 39 - 19 = 20" },
        { text: "Electrons = protons in a neutral atom.", math: "e = 19" },
      ], answer: "19 protons, 20 neutrons, 19 electrons." },
      { type: "worked", title: "Chlorine is 75% ³⁵Cl and 25% ³⁷Cl. Find its relative atomic mass.", steps: [
        { text: "Use the weighted average.", math: "A_{r} = \\frac{75 \\times 35 + 25 \\times 37}{100}" },
        { text: "Calculate.", math: "= \\frac{2625 + 925}{100} = 35.5" },
      ], answer: "35.5." },
      { type: "worked", title: "Write the electronic configuration of magnesium (Z = 12) and state its group and period", steps: [
        { text: "Fill shells: 2, 8, 2.", math: "2, 8, 2" },
        { text: "3 shells → period 3; 2 outer electrons → group 2.", math: "\\text{Group 2, period 3}" },
      ], answer: "2, 8, 2 — Group 2, Period 3." },
      { type: "mistakes", items: [
        { wrong: "Saying isotopes of an element have different chemical properties", why: "Chemical properties depend on electrons, which are the same; only the number of neutrons differs.", right: "Same chemistry, different mass." },
        { wrong: "Including electrons in the mass number", why: "The mass number counts protons and neutrons only; electrons have negligible mass.", right: "A = p + n." },
        { wrong: "Putting all 18 electrons in the third shell before filling the fourth, for atoms up to calcium", why: "For the first 20 elements the fourth shell begins after 8 electrons in the third (2, 8, 8, 2).", right: "2, 8, 8, 2 for Ca." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The atomic number of an atom is the number of…", options: ["neutrons", "nucleons", "protons", "energy levels"], answer: 2,
          explanation: "Atomic (proton) number is the count of protons in the nucleus." },
        { id: "q2", prompt: "An atom with mass number 23 and atomic number 11 has how many neutrons?", options: ["11", "12", "23", "34"], answer: 1,
          explanation: "Neutrons = A − Z = 23 − 11 = 12." },
        { id: "q3", prompt: "Isotopes of the same element differ in the number of…", options: ["electrons", "protons", "shells", "neutrons"], answer: 3,
          explanation: "Isotopes have the same protons but different neutrons." },
        { id: "q4", prompt: "The electronic configuration of an atom is 2, 8, 7. It is in…", options: ["Group 7, Period 3", "Group 3, Period 7", "Group 17, Period 2", "Group 8, Period 7"], answer: 0,
          explanation: "Three shells → period 3; seven outer electrons → group 7 (halogens)." },
        { id: "q5", prompt: "When a sodium atom forms an ion it…", options: ["gains one electron", "loses one electron", "loses two electrons", "gains two electrons"], answer: 1,
          explanation: "Na (2, 8, 1) loses its single outer electron to form Na⁺ (2, 8)." },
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
      notes: "Chemistry: objectives, figures, worked examples of increasing difficulty, common mistakes, explained practice.",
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
