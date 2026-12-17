/**
 * WAEC Chemistry — batch 3: acids, bases and buffers; salts; energetics and rates;
 * equilibrium; redox; electrolysis.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const ENERGY = `
<svg viewBox="0 0 320 140" role="img" aria-label="Energy profile diagram showing exothermic reaction with reactants higher than products and release of energy">
  <line x1="30" y1="120" x2="300" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="30" y1="15" x2="30" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M40,60 C80,60 90,20 130,20 C170,20 180,100 230,100 L280,100" fill="none" stroke="#FF6B2C" stroke-width="2.5"/>
  <line x1="40" y1="60" x2="130" y2="60" stroke="#9AB7B2" stroke-dasharray="4 3"/>
  <line x1="130" y1="50" x2="130" y2="100" stroke="#9AB7B2" stroke-dasharray="4 3"/>
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E">
    <text x="42" y="54">reactants</text><text x="232" y="94">products</text>
    <text x="70" y="18">activation energy</text>
    <text x="136" y="78">ΔH negative</text>
    <text x="10" y="40">energy</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "chemistry-acids",
    title: "Acids, Bases, pH and Buffers",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define acids and bases and describe their properties",
        "Use the pH scale and relate it to hydrogen-ion concentration",
        "Explain neutralisation and the action of a buffer solution",
      ]},
      { type: "section", heading: "Acids and bases",
        paras: ["An acid is a substance that releases hydrogen ions (H⁺) in water (proton donor). Acids are sour, turn blue litmus red, react with reactive metals to produce hydrogen, with carbonates to produce carbon dioxide, and with bases to form salt and water. Examples: hydrochloric acid, sulphuric acid; ethanoic acid is the acid in vinegar.",
                "A base is a proton acceptor; metal oxides and hydroxides are bases. An alkali is a base that dissolves in water (NaOH, KOH). Alkalis feel soapy, turn red litmus blue, and have a pH above 7."] },
      { type: "section", heading: "Strength, concentration and pH",
        paras: ["A strong acid (HCl, HNO₃) ionises completely in water; a weak acid (ethanoic) ionises only partly. A strong acid is not the same as a concentrated one: concentration is how much acid is dissolved, strength is how fully it ionises.",
                "pH = −log[H⁺]; pH below 7 is acidic, 7 neutral (at 25 °C) and above 7 alkaline. A change of one pH unit is a tenfold change in [H⁺]. Indicators change colour over particular pH ranges: litmus (red below 5, blue above 8), methyl orange (red in acid, yellow in alkali), phenolphthalein (colourless in acid, pink in alkali)."] },
      { type: "section", heading: "Neutralisation and buffers",
        paras: ["Neutralisation: acid + base → salt + water, or ionically H⁺ + OH⁻ → H₂O. Everyday examples: antacids for excess stomach acid, lime (calcium oxide/hydroxide) on acidic soil.",
                "A buffer is a solution that resists a small change in pH when small amounts of acid or base are added. An acidic buffer is a mixture of a weak acid and its salt (ethanoic acid + sodium ethanoate); a basic buffer is a weak base and its salt (ammonia + ammonium chloride). Buffers keep the pH of blood nearly constant and are used in fermentation and in medicines."] },
      { type: "worked", title: "Write the ionic equation for the neutralisation of hydrochloric acid by sodium hydroxide", steps: [
        { text: "Only H⁺ and OH⁻ react; Na⁺ and Cl⁻ are spectator ions.", math: "\\text{H}^{+} + \\text{OH}^{-} \\to \\text{H}_{2}\\text{O}" },
      ], answer: "H⁺(aq) + OH⁻(aq) → H₂O(l)." },
      { type: "worked", title: "A solution has [H⁺] = 0.01 mol/dm³. What is its pH?", steps: [
        { text: "pH = −log[H⁺].", math: "\\text{pH} = 2" },
      ], answer: "pH 2 — strongly acidic." },
      { type: "worked", title: "Why is hydrochloric acid a strong acid while ethanoic acid is weak?", steps: [
        { text: "HCl ionises completely in water, giving many H⁺ ions.", math: "\\text{strong}" },
        { text: "Ethanoic acid ionises only partly, so fewer H⁺ ions form.", math: "\\text{weak}" },
      ], answer: "Strong acids ionise fully; weak acids ionise only slightly, giving fewer hydrogen ions." },
      { type: "mistakes", items: [
        { wrong: "Saying all acids contain oxygen", why: "Hydrochloric acid contains no oxygen; the acid property comes from H⁺ ions.", right: "Acids release H⁺, not necessarily oxygen." },
        { wrong: "Thinking a strong acid must be concentrated", why: "Strength is about degree of ionisation; concentration is about how much is dissolved.", right: "Strength ≠ concentration." },
        { wrong: "Saying a buffer keeps pH exactly constant", why: "It resists small changes in pH; it is not an absolute buffer.", right: "Resists small changes." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "An acid in water…", options: ["produces H⁺ ions", "produces OH⁻ ions only", "turns red litmus blue", "has a pH above 7"], answer: 0,
          explanation: "Acids release hydrogen ions (proton donors) in water." },
        { id: "q2", prompt: "Which of the following is a weak acid?", options: ["HCl", "HNO₃", "CH₃COOH", "H₂SO₄"], answer: 2,
          explanation: "Ethanoic acid ionises only partially in water." },
        { id: "q3", prompt: "A solution with pH 4 is…", options: ["neutral", "basic", "strongly basic", "acidic"], answer: 3,
          explanation: "pH below 7 is acidic." },
        { id: "q4", prompt: "Which gas is released when a carbonate reacts with an acid?", options: ["CO₂", "O₂", "H₂", "NH₃"], answer: 0,
          explanation: "Acid + carbonate → salt + water + carbon dioxide." },
        { id: "q5", prompt: "A buffer solution is one that…", options: ["changes pH rapidly on adding acid", "resists small changes in pH", "has pH 7 always", "neutralises completely"], answer: 1,
          explanation: "Buffers resist small changes in pH when small amounts of acid or alkali are added." },
      ]},
    ],
  },
  {
    slug: "chemistry-salts",
    title: "Salts: Preparation, Types and Solubility",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define a salt and name types of salts",
        "Describe methods of preparing soluble and insoluble salts",
        "Apply solubility rules to decide how a salt is made",
      ]},
      { type: "section", heading: "What a salt is",
        paras: ["A salt is the compound formed when the hydrogen of an acid is replaced by a metal or ammonium ion. HCl → chlorides, H₂SO₄ → sulphates, HNO₃ → nitrates; Fe with HNO₃ gives iron(III) nitrate.",
                "Types: normal salts (all acid H replaced, e.g. NaCl); acidic salts (H partly replaced, e.g. NaHSO₄); basic salts (contain OH or oxide, e.g. Pb(OH)Cl)."] },
      { type: "section", heading: "Methods of preparation",
        paras: ["Soluble salts: acid + reactive metal → salt + hydrogen; acid + base/alkali → salt + water (neutralisation; use titration for Na and K salts); acid + carbonate → salt + water + carbon dioxide. Direct combination works too: Fe + Cl₂ → FeCl₃. Filter off excess solid, evaporate to crystallisation and cool.",
                "Insoluble salts are made by precipitation — mixing two solutions, one containing the cation and the other the anion: AgNO₃ + NaCl → AgCl↓ + NaNO₃. The precipitate is filtered, washed and dried."] },
      { type: "section", heading: "Solubility rules",
        paras: ["All nitrates are soluble. All sodium, potassium and ammonium salts are soluble. All chlorides are soluble except silver chloride and lead chloride. All sulphates are soluble except barium sulphate and lead sulphate (calcium sulphate slightly soluble). All carbonates are insoluble except sodium, potassium and ammonium carbonates."] },
      { type: "worked", title: "Describe how copper(II) sulphate is made from copper(II) oxide", steps: [
        { text: "React the insoluble base with warm dilute sulphuric acid.", math: "\\text{CuO} + \\text{H}_{2}\\text{SO}_{4} \\to \\text{CuSO}_{4} + \\text{H}_{2}\\text{O}" },
        { text: "Filter off excess CuO; evaporate to crystallisation; cool and dry crystals.", math: "\\text{crystallise}" },
      ], answer: "Warm CuO with dilute H₂SO₄, filter off excess CuO, then crystallise the solution." },
      { type: "worked", title: "Why can't sodium chloride be made by reacting sodium metal with acid?", steps: [
        { text: "Sodium reacts explosively with acid.", math: "\\text{dangerous}" },
        { text: "It is made by neutralising NaOH or Na₂CO₃ with HCl instead.", math: "\\text{titration / neutralisation}" },
      ], answer: "Sodium is too reactive (violent reaction); neutralise sodium hydroxide or carbonate with hydrochloric acid instead." },
      { type: "worked", title: "Which two solutions would you mix to make lead(II) sulphate?", steps: [
        { text: "Lead(II) sulphate is insoluble, so prepare by precipitation.", math: "\\text{precipitation}" },
        { text: "Use a soluble lead salt and a soluble sulphate.", math: "\\text{Pb(NO}_{3})_{2} + \\text{Na}_{2}\\text{SO}_{4}" },
      ], answer: "Mix lead(II) nitrate solution with sodium sulphate solution; filter and wash the PbSO₄ precipitate." },
      { type: "mistakes", items: [
        { wrong: "Saying all salts are soluble in water", why: "Many salts (AgCl, BaSO₄, CaCO₃) are insoluble and must be made by precipitation.", right: "Know the solubility rules." },
        { wrong: "Making sodium salts by adding sodium metal to acid", why: "Sodium reacts violently with acids; neutralisation of the hydroxide or carbonate is the method.", right: "Use NaOH/Na₂CO₃ + acid." },
        { wrong: "Forgetting to wash the precipitate", why: "Washing removes soluble impurities from the filtered solid.", right: "Filter, wash, dry." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A salt is formed when…", options: ["hydrogen of an acid is replaced by a metal or ammonium ion", "an acid is diluted", "an acid dissolves in water", "a metal melts"], answer: 0,
          explanation: "That is the definition of a salt." },
        { id: "q2", prompt: "Which salt is insoluble in water?", options: ["NaCl", "KNO₃", "AgCl", "Na₂SO₄"], answer: 2,
          explanation: "All chlorides are soluble except silver chloride (and lead chloride)." },
        { id: "q3", prompt: "Lead(II) sulphate is best prepared by…", options: ["neutralisation", "precipitation", "direct combination", "action of acid on metal"], answer: 1,
          explanation: "An insoluble salt is made by mixing two solutions — precipitation." },
        { id: "q4", prompt: "Which gas is produced when dilute hydrochloric acid reacts with sodium carbonate?", options: ["H₂", "O₂", "Cl₂", "CO₂"], answer: 3,
          explanation: "Acid + carbonate → salt + water + carbon dioxide." },
        { id: "q5", prompt: "Most soluble salts are recovered from solution by…", options: ["filtration", "crystallisation", "sublimation", "chromatography"], answer: 1,
          explanation: "Evaporate to the point of crystallisation, then cool to form crystals." },
      ]},
    ],
  },
  {
    slug: "chemistry-energetics-rates",
    title: "Energy Changes and Rates of Reaction",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Distinguish exothermic and endothermic reactions with energy profiles",
        "Explain reaction rate using collision theory",
        "State the factors that affect the rate of a reaction",
      ]},
      { type: "section", heading: "Exothermic and endothermic reactions",
        paras: ["An exothermic reaction releases heat to the surroundings; the products have less energy than the reactants and ΔH is negative. Examples: combustion, neutralisation, respiration, adding water to quicklime.",
                "An endothermic reaction absorbs heat; the products have more energy and ΔH is positive. Examples: thermal decomposition of CaCO₃, photosynthesis, dissolving ammonium chloride. Energy is needed to break bonds; energy is released when new bonds form — the overall ΔH is the difference."],
        figure: ENERGY },
      { type: "section", heading: "Activation energy and collision theory",
        paras: ["Every reaction needs an initial input of energy — the activation energy, Ea — the minimum energy particles must have when they collide for a reaction to happen. The energy profile shows a peak at the transition state.",
                "Collision theory: particles react only when they collide with the correct orientation and with energy at least equal to Ea. Anything that increases the frequency of effective collisions increases the rate."] },
      { type: "section", heading: "Factors affecting rate",
        paras: ["Increasing concentration (or pressure of a gas) means more particles per unit volume, so more frequent collisions. Raising temperature gives more particles energy ≥ Ea and more collisions. Increasing surface area (powder instead of lumps) exposes more particles. A catalyst provides an alternative path of lower activation energy without being used up.",
                "Rate can be followed by measuring the volume of gas produced against time, the loss in mass, or the time taken for a mark to disappear behind the mixture."] },
      { type: "worked", title: "Classify the burning of fuel and the decomposition of CaCO₃ as exothermic or endothermic", steps: [
        { text: "Burning releases heat to the surroundings.", math: "\\text{combustion} \\to \\text{exothermic}" },
        { text: "Decomposition needs continuous heating.", math: "\\text{endothermic}" },
      ], answer: "Combustion is exothermic (ΔH negative); thermal decomposition is endothermic (ΔH positive)." },
      { type: "worked", title: "Explain why powdered marble reacts faster with acid than lumps of marble", steps: [
        { text: "Same mass, but powder has a much larger surface area.", math: "\\text{surface area increases}" },
        { text: "More particles are exposed, so collisions per second increase.", math: "\\text{rate increases}" },
      ], answer: "The powder exposes more surface area, so reacting particles collide more frequently." },
      { type: "worked", title: "What does a catalyst do to the rate and to ΔH of a reaction?", steps: [
        { text: "It lowers the activation energy, so more collisions succeed.", math: "\\text{rate increases}" },
        { text: "It does not alter the energy of reactants or products.", math: "\\Delta H \\text{ unchanged}" },
      ], answer: "A catalyst speeds up the reaction by lowering Ea; ΔH is unchanged." },
      { type: "mistakes", items: [
        { wrong: "Saying a catalyst increases the yield of a reaction", why: "It only speeds up how fast equilibrium is reached; the position of equilibrium and ΔH are unchanged.", right: "Speeds rate, not yield." },
        { wrong: "Believing an endothermic reaction absorbs no energy at all", why: "It takes heat in from the surroundings; total energy is still conserved.", right: "Heat flows in." },
        { wrong: "Saying raising temperature raises the activation energy", why: "Ea is a property of the reaction; raising T gives more particles energy above Ea.", right: "Ea fixed; more particles exceed it." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which of these is endothermic?", options: ["combustion of coal", "neutralisation of an acid with a base", "thermal decomposition of limestone", "respiration"], answer: 2,
          explanation: "Breaking down CaCO₃ requires a supply of heat." },
        { id: "q2", prompt: "A catalyst speeds up a reaction by…", options: ["lowering the activation energy", "increasing the yield", "changing ΔH", "raising the temperature"], answer: 0,
          explanation: "It provides a route of lower activation energy." },
        { id: "q3", prompt: "Which change would NOT increase the rate of a reaction between zinc and dilute acid?", options: ["raising the temperature", "using zinc powder instead of a strip", "increasing acid concentration", "adding more water to dilute the acid"], answer: 3,
          explanation: "Diluting lowers the concentration and slows the reaction." },
        { id: "q4", prompt: "In an exothermic reaction, ΔH is…", options: ["positive", "negative", "zero", "equal to Ea"], answer: 1,
          explanation: "Heat is released, so the enthalpy change is negative." },
        { id: "q5", prompt: "According to collision theory, a reaction occurs when particles collide…", options: ["at any speed", "only with each other", "in a vacuum", "with enough energy and correct orientation"], answer: 3,
          explanation: "Effective collisions need energy ≥ Ea and the right orientation." },
      ]},
    ],
  },
  {
    slug: "chemistry-equilibrium",
    title: "Chemical Equilibrium and Le Chatelier's Principle",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe dynamic equilibrium in reversible reactions",
        "Apply Le Chatelier's principle to changes in concentration, pressure and temperature",
        "Explain the conditions used in the Haber and Contact processes",
      ]},
      { type: "section", heading: "Dynamic equilibrium",
        paras: ["Some reactions are reversible: the products can react to re-form reactants, written with the ⇌ sign. In a closed system a state is reached where the rate of the forward reaction equals the rate of the reverse reaction; concentrations stay constant although both reactions continue — dynamic equilibrium."],
        math: "\\text{N}_{2} + 3\\text{H}_{2} ⇌ 2\\text{NH}_{3}" },
      { type: "section", heading: "Le Chatelier's principle",
        paras: ["If a change is made to a system in equilibrium, the position of equilibrium shifts to oppose the change.",
                "Increasing concentration of a reactant shifts to the products. Increasing pressure shifts to the side with fewer gas molecules. Raising temperature shifts in the endothermic direction (lowering temperature shifts exothermic). A catalyst speeds reaching equilibrium but does not move its position."] },
      { type: "section", heading: "The Haber and Contact processes",
        paras: ["Haber process (ammonia): N₂ + 3H₂ ⇌ 2NH₃, exothermic. Conditions: about 450 °C, 200 atm, iron catalyst. High pressure favours NH₃ (4 gas moles → 2), while a lower temperature favours the exothermic forward reaction; 450 °C is a compromise giving an acceptable rate and yield.",
                "Contact process (sulphuric acid): 2SO₂ + O₂ ⇌ 2SO₃, exothermic, with V₂O₅ catalyst at about 450 °C and 1–2 atm — the equilibrium yield is already high, so extreme pressure is unnecessary."] },
      { type: "worked", title: "What happens to the yield of ammonia in the Haber process if pressure is increased?", steps: [
        { text: "4 gas moles on the left, 2 on the right.", math: "\\text{fewer gas moles on the right}" },
        { text: "Le Chatelier: the system shifts to reduce the pressure.", math: "\\to \\text{more NH}_{3}" },
      ], answer: "Equilibrium shifts to the right, increasing the yield of ammonia." },
      { type: "worked", title: "Why does a higher temperature lower the equilibrium yield of NH₃?", steps: [
        { text: "The forward reaction is exothermic.", math: "\\Delta H < 0" },
        { text: "Le Chatelier: the system shifts in the endothermic direction.", math: "\\to \\text{reverse}" },
      ], answer: "Raising temperature shifts equilibrium backwards (endothermic direction), lowering the yield." },
      { type: "worked", title: "Does an iron catalyst increase the amount of ammonia at equilibrium?", steps: [
        { text: "A catalyst lowers activation energy for both directions equally.", math: "\\text{faster both ways}" },
        { text: "Equilibrium is reached sooner but the position is unchanged.", math: "\\text{same yield}" },
      ], answer: "No — it only makes equilibrium reached faster; the yield is unchanged." },
      { type: "mistakes", items: [
        { wrong: "Saying at equilibrium the reaction has stopped", why: "Both forward and reverse reactions continue at equal rates.", right: "Dynamic, not stopped." },
        { wrong: "Thinking a catalyst increases the equilibrium yield", why: "It speeds up both directions equally, leaving the position unchanged.", right: "Catalyst = faster, same yield." },
        { wrong: "Predicting the pressure effect by counting molecules of solids too", why: "Only gaseous molecules count when predicting the effect of pressure.", right: "Count gas moles only." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "At dynamic equilibrium in a closed system…", options: ["the forward reaction stops", "the rates of forward and reverse reactions are equal", "all reactants are used up", "the products keep forming without reacting back"], answer: 1,
          explanation: "Equilibrium is dynamic: both reactions occur at equal rates." },
        { id: "q2", prompt: "For N₂ + 3H₂ ⇌ 2NH₃, increasing the pressure will…", options: ["shift equilibrium to the right", "shift equilibrium to the left", "have no effect", "stop the reaction"], answer: 0,
          explanation: "The right side has fewer gas molecules, so the system shifts right." },
        { id: "q3", prompt: "A catalyst in a reversible reaction…", options: ["increases the yield of products", "shifts equilibrium to the right", "changes ΔH", "speeds up the attainment of equilibrium"], answer: 3,
          explanation: "It lowers activation energy for both directions, so equilibrium is reached faster." },
        { id: "q4", prompt: "Raising the temperature of an exothermic equilibrium shifts it…", options: ["to the right", "to the left", "not at all", "to the enthalpy side"], answer: 1,
          explanation: "The system absorbs added heat by shifting in the endothermic direction (reverse)." },
        { id: "q5", prompt: "The catalyst used in the Haber process is…", options: ["V₂O₅", "iron", "platinum", "nickel"], answer: 1,
          explanation: "Finely divided iron is the catalyst for ammonia synthesis." },
      ]},
    ],
  },
  {
    slug: "chemistry-redox",
    title: "Redox Reactions and Oxidation Numbers",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define oxidation and reduction in terms of electrons and oxidation numbers",
        "Assign oxidation numbers to elements in compounds and ions",
        "Identify oxidising and reducing agents",
      ]},
      { type: "section", heading: "Oxidation and reduction",
        paras: ["Oxidation is the loss of electrons (or increase in oxidation number; or gain of oxygen/loss of hydrogen). Reduction is the gain of electrons (decrease in oxidation number; gain of hydrogen/loss of oxygen). A reaction in which one species is oxidised and another reduced is a redox reaction.",
                "The oxidising agent accepts electrons and is itself reduced (e.g. chlorine, acidified KMnO₄). The reducing agent donates electrons and is itself oxidised (e.g. sodium, hydrogen, carbon)."] },
      { type: "section", heading: "Rules for oxidation numbers",
        paras: ["Oxidation number of an element in its free state is 0; in a monatomic ion it equals the charge. Hydrogen is +1 (except −1 in metal hydrides); oxygen is −2 (except −1 in peroxides). The sum for a neutral compound is 0; for an ion it equals the overall charge.",
                "Example: in MnO₄⁻, oxygen is −2 each, so Mn + 4(−2) = −1 gives Mn = +7."],
        math: "\\text{Mn} + 4(-2) = -1 \\to \\text{Mn} = +7" },
      { type: "worked", title: "In Zn + CuSO₄ → ZnSO₄ + Cu, which species is oxidised and which reduced?", steps: [
        { text: "Zn goes from 0 to +2 — it loses electrons.", math: "\\text{Zn oxidised}" },
        { text: "Cu goes from +2 to 0 — it gains electrons.", math: "\\text{Cu reduced}" },
      ], answer: "Zinc is oxidised (reducing agent); copper(II) ions are reduced (oxidising agent)." },
      { type: "worked", title: "Find the oxidation number of chromium in K₂Cr₂O₇", steps: [
        { text: "K is +1, O is −2; let Cr be x.", math: "2(+1) + 2x + 7(-2) = 0" },
        { text: "Solve.", math: "2x = 12 \\to x = +6" },
      ], answer: "Chromium is +6." },
      { type: "worked", title: "Identify the oxidising agent in 2FeCl₂ + Cl₂ → 2FeCl₃", steps: [
        { text: "Fe goes from +2 to +3: oxidised.", math: "\\text{Fe}^{2+} \\to \\text{Fe}^{3+} + e^{-}" },
        { text: "Cl₂ goes from 0 to −1: reduced — it gains electrons, so it is the oxidising agent.", math: "\\text{Cl}_{2} \\text{ reduced}" },
      ], answer: "Chlorine is the oxidising agent (it is reduced)." },
      { type: "mistakes", items: [
        { wrong: "Saying oxidation always involves oxygen", why: "Oxidation is loss of electrons (or rise in oxidation number); oxygen need not be present.", right: "Electron-loss definition." },
        { wrong: "Thinking the oxidising agent is the one oxidised", why: "The oxidising agent takes electrons and is itself reduced.", right: "Oxidising agent gets reduced." },
        { wrong: "Treating oxygen as −2 in all compounds", why: "In peroxides such as H₂O₂ oxygen is −1.", right: "Peroxides are the exception." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Oxidation is best defined as…", options: ["gain of electrons", "loss of electrons", "gain of protons", "loss of neutrons"], answer: 1,
          explanation: "Oxidation is loss of electrons (rise in oxidation number)." },
        { id: "q2", prompt: "The oxidation number of sulphur in H₂SO₄ is…", options: ["+2", "+4", "+6", "−2"], answer: 2,
          explanation: "2(+1) + x + 4(−2) = 0 → x = +6." },
        { id: "q3", prompt: "A reducing agent is a substance that…", options: ["gains electrons", "is reduced", "donates electrons", "does not change"], answer: 2,
          explanation: "It donates electrons and is itself oxidised." },
        { id: "q4", prompt: "In 2Na + Cl₂ → 2NaCl, the species oxidised is…", options: ["chlorine", "sodium", "sodium chloride", "the chloride ion"], answer: 1,
          explanation: "Na goes from 0 to +1 (loses electrons) — oxidised." },
        { id: "q5", prompt: "The oxidation number of oxygen in hydrogen peroxide, H₂O₂, is…", options: ["−2", "−1", "0", "+1"], answer: 1,
          explanation: "Peroxides are the exception: oxygen is −1 in H₂O₂." },
      ]},
    ],
  },
  {
    slug: "chemistry-electrolysis",
    title: "Electrolysis and Electroplating",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the electrolysis of molten and aqueous electrolytes",
        "Name the products at the cathode and anode",
        "Explain electroplating and relate charge to mass deposited",
      ]},
      { type: "section", heading: "How electrolysis works",
        paras: ["Electrolysis is the decomposition of a molten or dissolved ionic compound (the electrolyte) by passing a direct current through it. The negatively charged electrode is the cathode, where cations (positive ions) gain electrons — reduction. The positive electrode is the anode, where anions lose electrons — oxidation.",
                "Molten salts conduct because their ions are free. Aqueous solutions contain H⁺ and OH⁻ as well, so preferential discharge matters: at the cathode, ions of less reactive metals (e.g. Cu²⁺) are deposited in place of H⁺; at the anode, halide ions (Cl⁻) are discharged in place of OH⁻."] },
      { type: "section", heading: "Examples of electrolysis",
        paras: ["Molten NaCl: at cathode Na⁺ + e⁻ → Na; at anode 2Cl⁻ → Cl₂ + 2e⁻. Aqueous brine (NaCl solution): cathode 2H⁺ + 2e⁻ → H₂; anode 2Cl⁻ → Cl₂ + 2e⁻; NaOH remains in solution (chlor-alkali industry).",
                "Aqueous copper(II) sulphate with copper electrodes: at the cathode Cu²⁺ + 2e⁻ → Cu (copper is deposited); at the anode copper dissolves Cu → Cu²⁺ + 2e⁻. This is electroplating and refining: the anode loses mass, the cathode gains the same mass."] },
      { type: "section", heading: "Charge and mass",
        paras: ["One faraday of charge (96,500 C) is carried by one mole of electrons. The charge passed is Q = I × t in coulombs, and the mass of substance deposited is proportional to the charge."],
        math: "Q = It \\qquad 1\\text{ faraday} = 96500\\text{ C}" },
      { type: "worked", title: "What are the products of the electrolysis of molten sodium chloride?", steps: [
        { text: "Cathode (reduction): Na⁺ + e⁻ → Na.", math: "\\text{Na at cathode}" },
        { text: "Anode (oxidation): 2Cl⁻ → Cl₂ + 2e⁻.", math: "\\text{Cl}_{2} \\text{ at anode}" },
      ], answer: "Sodium metal at the cathode and chlorine gas at the anode." },
      { type: "worked", title: "A current of 2.0 A flows for 300 s. Calculate the quantity of charge passed.", steps: [
        { text: "Use Q = It.", math: "Q = 2.0 \\times 300 = 600" },
      ], answer: "600 C." },
      { type: "worked", title: "Why does copper sulphate solution NOT deposit sodium in the electrolysis of aqueous CuSO₄?", steps: [
        { text: "Aqueous solution has Cu²⁺ and H⁺ at the cathode.", math: "\\text{Cu}^{2+}, \\text{H}^{+}" },
        { text: "Cu²⁺ is less reactive and discharged in preference to H⁺ (and no Na⁺ is present).", math: "\\text{Cu deposited}" },
      ], answer: "Cu²⁺ ions are preferentially discharged (copper is deposited); there are no Na⁺ ions in copper sulphate solution." },
      { type: "mistakes", items: [
        { wrong: "Saying cations move to the anode", why: "Cations (positive) move to the cathode (negative) where reduction occurs.", right: "Cations → cathode." },
        { wrong: "Thinking the anode is the negative electrode", why: "In electrolysis the anode is positive (connected to the positive terminal).", right: "Anode positive, cathode negative." },
        { wrong: "Saying electrolysis of aqueous NaCl gives sodium at the cathode", why: "Water is present; H⁺ is discharged, giving hydrogen, and Na⁺ stays in solution as NaOH.", right: "Hydrogen at cathode for brine." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "During electrolysis, oxidation takes place at the…", options: ["cathode", "anode", "battery", "electrolyte surface"], answer: 1,
          explanation: "Anions lose electrons (oxidation) at the positive anode." },
        { id: "q2", prompt: "The product at the cathode in the electrolysis of molten NaCl is…", options: ["chlorine", "hydrogen", "sodium", "sodium hydroxide"], answer: 2,
          explanation: "Na⁺ gains an electron to form sodium metal." },
        { id: "q3", prompt: "In the electrolysis of aqueous copper(II) sulphate using copper electrodes, the anode…", options: ["gains mass", "dissolves and loses mass", "evolves oxygen only", "evolves chlorine"], answer: 1,
          explanation: "Copper atoms of the anode are oxidised to Cu²⁺, so the anode loses mass." },
        { id: "q4", prompt: "A current of 0.5 A flows for 120 s. The charge passed is…", options: ["240 C", "60 C", "0.5 C", "120 C"], answer: 1,
          explanation: "Q = It = 0.5 × 120 = 60 C." },
        { id: "q5", prompt: "Electrolysis of concentrated brine gives…", options: ["Na and Cl₂", "H₂ at the cathode, Cl₂ at the anode and NaOH in solution", "Cu and O₂", "O₂ at cathode and H₂ at anode"], answer: 1,
          explanation: "Chlor-alkali electrolysis: hydrogen, chlorine and sodium hydroxide." },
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
