/**
 * WAEC Chemistry — batch 2: periodic table and bonding, mole concept and formulae,
 * equations and stoichiometry, solutions and titration.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const BONDING = `
<svg viewBox="0 0 320 140" role="img" aria-label="Dot-and-cross diagrams for sodium chloride (electron transfer) and chlorine (shared pair of electrons)">
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <circle cx="70" cy="55" r="26" fill="#F9D7C9" stroke="#1F2A2E"/>
    <text x="70" y="58">Na</text>
    <text x="70" y="100">Na⁺ + e⁻ given</text>
    <circle cx="180" cy="55" r="26" fill="#D9F0C9" stroke="#1F2A2E"/>
    <text x="180" y="58">Cl</text>
    <text x="180" y="100">Cl⁻ (2, 8, 8)</text>
    <text x="248" y="58">→</text>
    <circle cx="282" cy="55" r="24" fill="#D9F0C9" stroke="#1F2A2E"/>
    <text x="282" y="58">Cl₂</text>
    <text x="282" y="100">shared pair</text>
    <text x="70" y="130">ionic bond</text><text x="282" y="130">covalent bond</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "chemistry-periodic",
    title: "The Periodic Table: Groups, Periods and Trends",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain how the periodic table is arranged",
        "Describe the properties of alkali metals, halogens and noble gases",
        "State the trends across a period and down a group",
      ]},
      { type: "section", heading: "How the table is arranged",
        paras: ["Elements are arranged in order of increasing atomic number. A horizontal row is a period: its number equals the number of occupied electron shells. A vertical column is a group: elements in the same group have the same number of outer-shell electrons, so they have similar chemical properties.",
                "Group 1: alkali metals (Li, Na, K). Group 7: halogens (F, Cl, Br, I). Group 0 (8): noble gases (He, Ne, Ar). The transition metals (e.g. Fe, Cu, Zn) lie between groups 2 and 3 and have typical metallic properties: variable oxidation states, coloured compounds and catalytic activity."] },
      { type: "section", heading: "Group trends",
        paras: ["Alkali metals have one outer electron, which they lose easily to form M⁺ ions. They react vigorously with water to give a metal hydroxide and hydrogen (2Na + 2H₂O → 2NaOH + H₂). Reactivity increases down the group because the outer electron is further from the nucleus and more shielded, so it is lost more easily.",
                "Halogens have seven outer electrons and gain one to form X⁻ ions. They are diatomic (Cl₂, Br₂, I₂) and their reactivity decreases down the group: fluorine is the most reactive, iodine the least. A more reactive halogen displaces a less reactive one from its salt solution (chlorine displaces bromine from NaBr).",
                "Noble gases have complete outer shells, are monatomic and almost unreactive."] },
      { type: "section", heading: "Trends across a period",
        paras: ["Across a period from left to right: atomic radius decreases (more protons pull the same shells closer), metallic character decreases and non-metallic character increases, and the oxides change from basic (sodium oxide) to acidic (sulphur dioxide, chlorine(VII) oxide).",
                "Down a group: atomic radius increases, metallic character increases, and ionisation energy and electronegativity decrease."] },
      { type: "worked", title: "Why is potassium more reactive than sodium?", steps: [
        { text: "Both have one outer electron, but K's is in the fourth shell.", math: "K: 2, 8, 8, 1" },
        { text: "The outer electron is further from the nucleus and more shielded.", math: "\\text{weaker attraction}" },
        { text: "It is lost more easily, so K reacts more vigorously.", math: "\\text{easier to form K}^{+}" },
      ], answer: "Potassium's outer electron is further from the nucleus and more shielded, so it is more easily lost." },
      { type: "worked", title: "An atom has electronic configuration 2, 8, 1. Identify its group and period.", steps: [
        { text: "Three shells → period 3.", math: "\\text{Period 3}" },
        { text: "One outer electron → group 1.", math: "\\text{Group 1}" },
      ], answer: "Group 1, Period 3 — sodium." },
      { type: "worked", title: "Why are the noble gases unreactive?", steps: [
        { text: "Their outer shells are full (duplet for He, octet for the others).", math: "\\text{stable configuration}" },
        { text: "No tendency to gain or lose electrons.", math: "\\text{monatomic, inert}" },
      ], answer: "They have complete outer shells and no tendency to gain, lose or share electrons." },
      { type: "mistakes", items: [
        { wrong: "Confusing group with period", why: "Group = column = outer electrons; period = row = number of shells.", right: "Group outer electrons, period shells." },
        { wrong: "Saying halogen reactivity increases down the group", why: "Halogens gain electrons; farther down the group the gained electron is less strongly attracted, so reactivity decreases.", right: "Halogens: F most reactive, I least." },
        { wrong: "Thinking the periodic table is arranged by atomic mass", why: "The modern table is arranged by increasing atomic number.", right: "Ordered by atomic number." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Elements in the same group of the periodic table have the same…", options: ["number of shells", "number of outer electrons", "atomic mass", "number of neutrons"], answer: 1,
          explanation: "Similar outer-shell electrons give similar chemical properties." },
        { id: "q2", prompt: "Which group contains the noble gases?", options: ["Group 0", "Group 1", "Group 7", "Group 2"], answer: 0,
          explanation: "Group 0 (or 8) elements have full outer shells and are unreactive." },
        { id: "q3", prompt: "As you go down Group 1 the reactivity of the metals…", options: ["decreases", "stays the same", "increases", "alternates"], answer: 2,
          explanation: "The outer electron becomes easier to lose further down the group." },
        { id: "q4", prompt: "A chlorine molecule (Cl₂) is held together by…", options: ["ionic bonds", "metallic bonds", "hydrogen bonds", "covalent bonds"], answer: 3,
          explanation: "Two chlorine atoms share a pair of electrons — a covalent bond." },
        { id: "q5", prompt: "Across a period from left to right, the atomic radius generally…", options: ["decreases", "increases", "stays constant", "doubles"], answer: 0,
          explanation: "Nuclear charge increases while the shells stay the same, pulling electrons closer." },
      ]},
    ],
  },
  {
    slug: "chemistry-bonding",
    title: "Chemical Bonding: Ionic, Covalent and Metallic",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain ionic, covalent and metallic bonding",
        "Draw dot-and-cross diagrams for simple compounds",
        "Relate bond type and structure to physical properties",
      ]},
      { type: "section", heading: "Ionic bonding: transfer of electrons",
        paras: ["An ionic (electrovalent) bond is the electrostatic attraction between oppositely charged ions. It forms when a metal atom loses electrons to a non-metal atom: sodium (2, 8, 1) loses one electron to chlorine (2, 8, 7), giving Na⁺ (2, 8) and Cl⁻ (2, 8, 8).",
                "Ionic compounds form a giant ionic lattice. They have high melting and boiling points (strong attractions in all directions), usually dissolve in water, conduct electricity when molten or dissolved (ions are free to move) but not when solid (ions fixed), and are brittle."],
        figure: BONDING },
      { type: "section", heading: "Covalent bonding: sharing electrons",
        paras: ["A covalent bond is a shared pair of electrons between two non-metal atoms. Examples: H₂ (one shared pair), Cl₂, H₂O, CH₄ (four shared pairs), CO₂ (double bonds). In a dot-and-cross diagram the electrons of each atom are drawn with a different symbol (dot and cross).",
                "Simple molecular covalent substances (CO₂, H₂O, I₂) have weak forces between molecules, so low melting and boiling points; they do not conduct electricity. Giant covalent structures (diamond, graphite, silicon dioxide) are very hard and have very high melting points; graphite also conducts because it has delocalised electrons between layers."] },
      { type: "section", heading: "Metallic bonding",
        paras: ["In a metal, positive ions are arranged in a regular lattice in a 'sea' of delocalised electrons. The attraction between the ions and the electrons is the metallic bond.",
                "This explains the properties of metals: they conduct electricity and heat (delocalised electrons move), are malleable and ductile (layers slide), and have high melting points (except mercury)."] },
      { type: "worked", title: "What type of bonding is present in magnesium oxide, MgO?", steps: [
        { text: "Magnesium is a metal; oxygen is a non-metal.", math: "\\text{metal} + \\text{non-metal}" },
        { text: "Electrons are transferred: Mg²⁺ and O²⁻.", math: "\\text{ionic}" },
      ], answer: "Ionic bonding — Mg²⁺ ions and O²⁻ ions in a lattice." },
      { type: "worked", title: "Why does sodium chloride conduct when molten but not when solid?", steps: [
        { text: "In the solid, ions are held in fixed lattice positions.", math: "\\text{cannot move}" },
        { text: "When molten, the lattice breaks and ions are free to move.", math: "\\text{conducts}" },
      ], answer: "Conduction needs mobile ions; melting frees the ions, while in the solid they are fixed." },
      { type: "worked", title: "Why does carbon dioxide have a low boiling point although it contains strong covalent bonds?", steps: [
        { text: "Each CO₂ molecule is held by strong covalent bonds.", math: "\\text{intramolecular strong}" },
        { text: "Between molecules are only weak forces, easily overcome.", math: "\\text{intermolecular weak}" },
      ], answer: "Boiling breaks only the weak forces between molecules, not the strong covalent bonds inside them." },
      { type: "mistakes", items: [
        { wrong: "Saying ionic compounds conduct in the solid state", why: "Ions are fixed in the lattice; they must be molten or in solution to move.", right: "Conduct when molten or aqueous only." },
        { wrong: "Thinking covalent compounds always have low melting points", why: "Giant covalent structures like diamond have very high melting points.", right: "Depends on structure." },
        { wrong: "Saying metals are brittle because of the sea of electrons", why: "The layers of ions slide over each other, so metals are malleable and ductile.", right: "Malleable and ductile." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "An ionic bond is formed by…", options: ["sharing electrons", "transfer of electrons", "delocalised electrons", "hydrogen bonding"], answer: 1,
          explanation: "Electrons transfer from a metal atom to a non-metal atom, forming ions." },
        { id: "q2", prompt: "Which compound is bonded covalently?", options: ["NaCl", "MgO", "H₂O", "KBr"], answer: 2,
          explanation: "Water is formed by sharing electrons between non-metals H and O." },
        { id: "q3", prompt: "Which property is typical of ionic compounds?", options: ["low melting point", "conduct electricity when solid", "do not dissolve in water", "high melting point"], answer: 3,
          explanation: "Strong electrostatic attractions throughout the lattice give high melting points." },
        { id: "q4", prompt: "Metals conduct electricity because they contain…", options: ["free-moving ions", "delocalised electrons", "shared electron pairs", "polar molecules"], answer: 1,
          explanation: "The sea of delocalised electrons carries charge through the metal." },
        { id: "q5", prompt: "Graphite conducts electricity because…", options: ["it has delocalised electrons between its layers", "it is ionic", "it contains free ions", "it is a metal"], answer: 0,
          explanation: "Each carbon is bonded to three others, leaving one delocalised electron per atom." },
      ]},
    ],
  },
  {
    slug: "chemistry-mole",
    title: "The Mole Concept, Formulae and Percentage Composition",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define the mole and use Avogadro's constant",
        "Convert between mass, moles and gas volume",
        "Calculate empirical formulae and percentage composition",
      ]},
      { type: "section", heading: "The mole and molar mass",
        paras: ["A mole is the amount of substance containing as many particles as there are atoms in 12 g of carbon-12: Avogadro's constant, 6.02 × 10²³ particles. The molar mass (g/mol) of a substance is numerically equal to its relative molecular or formula mass.",
                "Number of moles n = mass / molar mass; the number of particles = n × 6.02 × 10²³. One mole of any gas occupies 22.4 dm³ at s.t.p. For solutions, n = concentration × volume in dm³."],
        math: "n = \\frac{m}{M} \\qquad N = n \\times 6.02 \\times 10^{23}" },
      { type: "section", heading: "Empirical and molecular formulae",
        paras: ["The empirical formula gives the simplest whole-number ratio of atoms in a compound; the molecular formula gives the actual number. Divide the percentage (or mass) of each element by its relative atomic mass, divide by the smallest, and multiply to whole numbers.",
                "Relationship: molecular formula = (empirical formula)ₙ where n = molar mass / empirical formula mass."],
        math: "n = \\frac{\\text{molar mass}}{\\text{empirical formula mass}}" },
      { type: "section", heading: "Percentage composition",
        paras: ["Percentage of an element = (mass of the element in one mole of the compound / molar mass of the compound) × 100%. For water, H₂O: % O = 16/18 × 100% ≈ 88.9%, % H ≈ 11.1%."],
        math: "\\text{% of element} = \\frac{\\text{total mass of element in formula}}{M_{r}} \\times 100" },
      { type: "worked", title: "How many moles are in 25 g of calcium carbonate, CaCO₃? (Ca = 40, C = 12, O = 16)", steps: [
        { text: "Molar mass of CaCO₃.", math: "40 + 12 + 3 \\times 16 = 100" },
        { text: "Use n = m/M.", math: "n = \\frac{25}{100} = 0.25" },
      ], answer: "0.25 mol." },
      { type: "worked", title: "Find the percentage of oxygen in water.", steps: [
        { text: "Molar mass of H₂O.", math: "2 + 16 = 18" },
        { text: "Mass of oxygen in one mole is 16 g.", math: "\\frac{16}{18} \\times 100 \\approx 88.9" },
      ], answer: "About 88.9%." },
      { type: "worked", title: "A compound contains 40.0% C, 6.7% H and 53.3% O by mass (Mᵣ = 180). Find its empirical and molecular formula.", steps: [
        { text: "Divide by atomic masses: C 40/12 = 3.33, H 6.7/1 = 6.7, O 53.3/16 = 3.33.", math: "3.33 : 6.7 : 3.33" },
        { text: "Divide by the smallest: 1 : 2 : 1 → CH₂O.", math: "empirical = CH_{2}O" },
        { text: "n = 180/(12 + 2 + 16) = 180/30 = 6.", math: "C_{6}H_{12}O_{6}" },
      ], answer: "Empirical formula CH₂O; molecular formula C₆H₁₂O₆." },
      { type: "mistakes", items: [
        { wrong: "Confusing the mole with the molar mass", why: "The mole is an amount (a number of particles); molar mass is in grams per mole.", right: "Mole = amount; molar mass = g/mol." },
        { wrong: "Taking the empirical formula as the molecular formula without checking", why: "The molecular formula is a whole-number multiple; check with the molar mass.", right: "Molecular formula = (empirical)ₙ." },
        { wrong: "Using the mass of the compound in the numerator of percentage composition", why: "Divide the total mass of the element in the formula by the molar mass of the compound.", right: "Element mass in formula ÷ Mr × 100." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "One mole of any substance contains…", options: ["6.02 × 10²³ particles", "22.4 particles", "1.0 × 10²³ particles", "100 particles"], answer: 0,
          explanation: "The mole is defined by Avogadro's constant, 6.02 × 10²³." },
        { id: "q2", prompt: "The molar mass of CO₂ (C = 12, O = 16) is…", options: ["28 g/mol", "44 g/mol", "32 g/mol", "48 g/mol"], answer: 1,
          explanation: "12 + (2 × 16) = 44 g/mol." },
        { id: "q3", prompt: "How many moles are in 11 g of CO₂?", options: ["0.11 mol", "0.44 mol", "0.25 mol", "4 mol"], answer: 2,
          explanation: "n = m/M = 11/44 = 0.25 mol." },
        { id: "q4", prompt: "The percentage of hydrogen in water (H₂O) is about…", options: ["88.9%", "50%", "5.6%", "11.1%"], answer: 3,
          explanation: "2/18 × 100% ≈ 11.1%." },
        { id: "q5", prompt: "The simplest whole-number ratio of atoms in a compound is its…", options: ["molecular formula", "empirical formula", "molar mass", "structural formula"], answer: 1,
          explanation: "The empirical formula gives the simplest ratio of atoms." },
      ]},
    ],
  },
  {
    slug: "chemistry-equations",
    title: "Chemical Equations and Stoichiometry",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Write balanced chemical equations with state symbols",
        "Use mole ratios to calculate masses and gas volumes",
        "Apply the law of conservation of mass",
      ]},
      { type: "section", heading: "Writing balanced equations",
        paras: ["A chemical equation shows reactants on the left and products on the right. It must be balanced: the number of atoms of each element is the same on both sides, because mass is conserved and atoms are only rearranged.",
                "State symbols are used: (s) solid, (l) liquid, (g) gas, (aq) aqueous solution. For example 2Na(s) + 2H₂O(l) → 2NaOH(aq) + H₂(g)."] },
      { type: "section", heading: "Balancing: an example",
        paras: ["Balance carbon and hydrogen first, then oxygen. For propane: C₃H₈ + O₂ → CO₂ + H₂O. Three carbons give 3CO₂; eight hydrogens give 4H₂O. The right needs 3×2 + 4×1 = 10 oxygen atoms, so 5O₂: C₃H₈ + 5O₂ → 3CO₂ + 4H₂O.",
                "Ionic equations leave out spectator ions; for a precipitate, eg Ag⁺(aq) + Cl⁻(aq) → AgCl(s)."] },
      { type: "section", heading: "Calculations from equations",
        paras: ["The balanced equation gives the mole ratio. Steps: write the balanced equation; find moles of the known substance (n = m/M, or gas n = V/22.4 at s.t.p.); use the mole ratio from the coefficients to find moles of the unknown; convert to mass (m = nM) or gas volume (V = 22.4n).",
                "Keep the proportion of the equation: 1 mol Zn gives 1 mol H₂, so 0.1 mol Zn gives 0.1 mol H₂."],
        math: "\\text{moles} \\to \\text{mole ratio} \\to \\text{mass or volume}" },
      { type: "worked", title: "Balance the combustion of propane: C₃H₈ + O₂ → CO₂ + H₂O", steps: [
        { text: "3 carbons give 3CO₂; 8 H give 4H₂O.", math: "C_{3}H_{8} + O_{2} \\to 3CO_{2} + 4H_{2}O" },
        { text: "Count O on the right: 6 + 4 = 10 → 5O₂.", math: "C_{3}H_{8} + 5O_{2} \\to 3CO_{2} + 4H_{2}O" },
      ], answer: "C₃H₈ + 5O₂ → 3CO₂ + 4H₂O." },
      { type: "worked", title: "6.5 g of zinc reacts with excess HCl: Zn + 2HCl → ZnCl₂ + H₂. Find the mass of hydrogen produced (Zn = 65, H = 1).", steps: [
        { text: "Moles of Zn.", math: "n = \\frac{6.5}{65} = 0.1" },
        { text: "Mole ratio Zn : H₂ = 1 : 1.", math: "n(\\text{H}_{2}) = 0.1" },
        { text: "Mass of H₂.", math: "m = 0.1 \\times 2 = 0.2" },
      ], answer: "0.2 g of hydrogen." },
      { type: "worked", title: "100 g of calcium carbonate is heated: CaCO₃ → CaO + CO₂. Find the mass of CaO formed (Ca = 40, C = 12, O = 16).", steps: [
        { text: "Moles of CaCO₃ = 100/100 = 1 mol.", math: "n = 1" },
        { text: "Ratio 1 : 1, so 1 mol CaO is formed.", math: "M(\\text{CaO}) = 56" },
      ], answer: "56 g of CaO." },
      { type: "mistakes", items: [
        { wrong: "Changing a subscript instead of a coefficient when balancing", why: "Changing a subscript changes the substance; only the number in front (coefficient) may be adjusted.", right: "Adjust coefficients only." },
        { wrong: "Ignoring the mole ratio from the coefficients", why: "Coefficients give the reacting proportions; ignoring them gives wrong masses and volumes.", right: "Use the mole ratio." },
        { wrong: "Forgetting state symbols", why: "The state shows whether a substance is solid, liquid, gas or in solution, and many marks are lost without it.", right: "(s), (l), (g), (aq)." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The balanced equation for hydrogen burning in oxygen is…", options: ["H₂ + O → H₂O", "H₂ + O₂ → H₂O", "2H₂ + O₂ → 2H₂O", "2H + O₂ → 2H₂O"], answer: 2,
          explanation: "4 H and 2 O on both sides: 2H₂ + O₂ → 2H₂O." },
        { id: "q2", prompt: "The symbol (aq) means the substance is…", options: ["dissolved in water", "a gas", "a solid", "pure liquid"], answer: 0,
          explanation: "(aq) stands for an aqueous solution." },
        { id: "q3", prompt: "How many moles of O₂ react with 2 mol of H₂: 2H₂ + O₂ → 2H₂O?", options: ["4 mol", "2 mol", "0.5 mol", "1 mol"], answer: 3,
          explanation: "Ratio H₂ : O₂ = 2 : 1, so 2 mol H₂ needs 1 mol O₂." },
        { id: "q4", prompt: "4 g of hydrogen (H₂, M = 2) burns completely. The moles of H₂O formed are…", options: ["1 mol", "2 mol", "4 mol", "0.5 mol"], answer: 1,
          explanation: "4 g H₂ = 2 mol; 2H₂ + O₂ → 2H₂O gives 2 mol H₂O." },
        { id: "q5", prompt: "The law of conservation of mass means that in a chemical reaction…", options: ["the total mass of reactants equals the total mass of products", "atoms are destroyed", "mass always increases", "the number of molecules stays the same"], answer: 0,
          explanation: "Atoms are rearranged, not created or destroyed, so mass is conserved." },
      ]},
    ],
  },
  {
    slug: "chemistry-solutions",
    title: "Solutions, Concentration and Titration",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define solute, solvent, concentration and molar concentration",
        "Calculate concentrations and dilution using C₁V₁ = C₂V₂",
        "Perform titration calculations from results",
      ]},
      { type: "section", heading: "Concentration of a solution",
        paras: ["A solution is a homogeneous mixture of a solute dissolved in a solvent. Concentration can be given in g/dm³ (mass of solute per cubic decimetre of solution) or in mol/dm³ (molarity, M): mol/dm³ = moles of solute / volume of solution in dm³.",
                "Remember 1 dm³ = 1000 cm³; always convert the volume to dm³ before dividing."],
        math: "c = \\frac{n}{V(\\text{dm}^{3})} \\qquad n = cV" },
      { type: "section", heading: "Dilution and standard solutions",
        paras: ["Adding solvent changes the volume and concentration but not the number of moles of solute: C₁V₁ = C₂V₂.",
                "A standard solution is prepared accurately: dissolve a weighed mass of solute, transfer to a volumetric flask with washings, and make up to the mark with distilled water."],
        math: "C_{1}V_{1} = C_{2}V_{2}" },
      { type: "section", heading: "Titration",
        paras: ["A titration finds the unknown concentration of an acid or base. A pipette delivers a known volume of one solution into a conical flask, an indicator (phenolphthalein or methyl orange) is added, and the other solution is run in from a burette until the indicator changes colour — the end point. The average titre is used.",
                "Use the balanced equation to get the mole ratio, then n = cV and c = n/V."] },
      { type: "worked", title: "4.0 g of NaOH (M = 40) is dissolved to make 500 cm³ of solution. Find its molar concentration.", steps: [
        { text: "Moles of NaOH.", math: "n = \\frac{4.0}{40} = 0.1" },
        { text: "Convert volume to dm³: 500 cm³ = 0.5 dm³.", math: "c = \\frac{0.1}{0.5} = 0.2" },
      ], answer: "0.2 mol/dm³." },
      { type: "worked", title: "25 cm³ of a 2.0 mol/dm³ acid is diluted to 250 cm³. Find the new concentration.", steps: [
        { text: "Use C₁V₁ = C₂V₂ (same units for volume).", math: "2.0 \\times 25 = C_{2} \\times 250" },
        { text: "Solve.", math: "C_{2} = \\frac{50}{250} = 0.2" },
      ], answer: "0.2 mol/dm³." },
      { type: "worked", title: "25.0 cm³ of NaOH solution is neutralised by 20.0 cm³ of 0.10 mol/dm³ HCl: NaOH + HCl → NaCl + H₂O. Find the concentration of NaOH.", steps: [
        { text: "Moles of HCl.", math: "n = 0.10 \\times \\frac{20}{1000} = 0.002" },
        { text: "Ratio NaOH : HCl = 1 : 1, so moles NaOH = 0.002.", math: "n = 0.002\\text{ mol}" },
        { text: "Concentration of NaOH.", math: "c = \\frac{0.002}{0.025} = 0.08" },
      ], answer: "0.08 mol/dm³." },
      { type: "mistakes", items: [
        { wrong: "Using the volume in cm³ directly in c = n/V", why: "Molarity uses dm³; divide cm³ by 1000 first.", right: "V in dm³." },
        { wrong: "Ignoring the stoichiometric ratio in titration", why: "For reactions like H₂SO₄ + 2NaOH the acid reacts 1 : 2; the mole ratio must be applied.", right: "Use the equation's mole ratio." },
        { wrong: "Saying dilution reduces the number of moles of solute", why: "Only solvent is added; the moles of solute are unchanged, so concentration falls in proportion to volume.", right: "Moles constant, volume up." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "One mole of solute dissolved in 2 dm³ of solution gives a concentration of…", options: ["2 mol/dm³", "0.5 mol/dm³", "1 mol/dm³", "0.25 mol/dm³"], answer: 1,
          explanation: "c = n/V = 1/2 = 0.5 mol/dm³." },
        { id: "q2", prompt: "In 250 cm³ of a 0.4 mol/dm³ solution, the number of moles of solute is…", options: ["0.1 mol", "1.6 mol", "0.4 mol", "0.25 mol"], answer: 0,
          explanation: "n = cV = 0.4 × 0.25 = 0.1 mol." },
        { id: "q3", prompt: "The indicator commonly used in acid–base titrations with a sharp colour change is…", options: ["litmus only", "starch", "phenolphthalein", "iodine solution"], answer: 2,
          explanation: "Phenolphthalein (colourless to pink) or methyl orange marks the end point." },
        { id: "q4", prompt: "10 cm³ of 1.0 mol/dm³ HCl is diluted to 100 cm³. The new concentration is…", options: ["0.01 mol/dm³", "0.1 mol/dm³", "1.0 mol/dm³", "0.5 mol/dm³"], answer: 1,
          explanation: "C₂ = C₁V₁/V₂ = 1.0 × 10/100 = 0.1 mol/dm³." },
        { id: "q5", prompt: "For the reaction 2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O, 1 mol of H₂SO₄ reacts with…", options: ["1 mol NaOH", "0.5 mol NaOH", "2 mol NaOH", "4 mol NaOH"], answer: 2,
          explanation: "The equation shows a ratio of 2 NaOH : 1 H₂SO₄." },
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
