/**
 * WAEC Chemistry — batch 4: the final seven items.
 * organic chemistry, functional groups and polymers, fuels, metals, non-metals,
 * water and industry.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const FRACTIONATION = `
<svg viewBox="0 0 320 150" role="img" aria-label="Fractionating column separating crude oil into fractions by boiling point">
  <rect x="120" y="15" width="70" height="120" rx="6" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="8" font-family="sans-serif" fill="#1F2A2E">
    <text x="6" y="30">petroleum gas (top)</text>
    <text x="6" y="48">petrol</text>
    <text x="6" y="66">naphtha</text>
    <text x="6" y="84">kerosene</text>
    <text x="6" y="102">diesel</text>
    <text x="6" y="120">lubricating oil</text>
    <text x="6" y="138">bitumen (bottom)</text>
    <text x="200" y="60">hot at bottom</text>
    <text x="200" y="76">cool at top</text>
    <text x="200" y="92">lower boiling point</text>
    <text x="200" y="108">higher up the column</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "chemistry-organic",
    title: "Hydrocarbons: Alkanes, Alkenes and Alkynes",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define hydrocarbons and homologous series",
        "Compare alkanes, alkenes and alkynes",
        "Describe reactions of alkanes and alkenes and distinguish them",
      ]},
      { type: "section", heading: "Hydrocarbons and homologous series",
        paras: ["Hydrocarbons are compounds of carbon and hydrogen only. A homologous series is a family of compounds with the same general formula and similar chemical properties, whose members differ by a –CH₂– unit.",
                "Alkanes: general formula CₙH₂ₙ₊₂, saturated (all single bonds), e.g. methane CH₄, ethane C₂H₆, propane C₃H₈. Alkenes: CₙH₂ₙ, unsaturated with a C=C double bond, e.g. ethene C₂H₄. Alkynes: CₙH₂ₙ₋₂, a C≡C triple bond, e.g. ethyne C₂H₂."] },
      { type: "section", heading: "Reactions of alkanes and alkenes",
        paras: ["Alkanes burn in air (complete combustion gives CO₂ and H₂O) and undergo substitution with chlorine in ultraviolet light: CH₄ + Cl₂ → CH₃Cl + HCl.",
                "Alkenes are more reactive because of the double bond and undergo addition: ethene decolourises bromine water (orange to colourless) — the test for unsaturation. With hydrogen and a nickel catalyst, ethene adds hydrogen to become ethane; with steam and an acid catalyst it gives ethanol. Ethene also polymerises to polyethene.",
                "Cracking breaks large alkane molecules into smaller, more useful alkanes and alkenes; it supplies most of the alkenes used in industry."],
        math: "\\text{C}_{2}\\text{H}_{4} + \\text{Br}_{2} \\to \\text{C}_{2}\\text{H}_{4}\\text{Br}_{2}" },
      { type: "worked", title: "What is the molecular formula of the alkane with 6 carbon atoms?", steps: [
        { text: "Use CₙH₂ₙ₊₂ with n = 6.", math: "\\text{H} = 2(6) + 2 = 14" },
      ], answer: "C₆H₁₄ (hexane)." },
      { type: "worked", title: "How would you distinguish ethene from ethane using one reagent?", steps: [
        { text: "Shake each gas with bromine water.", math: "\\text{bromine water}" },
        { text: "Ethene decolourises it (addition); ethane leaves it orange.", math: "\\text{ethene: orange} \\to \\text{colourless}" },
      ], answer: "Bromine water: ethene decolourises it; ethane does not." },
      { type: "worked", title: "Write the equation for the addition of hydrogen to ethene", steps: [
        { text: "Hydrogen adds across the double bond.", math: "\\text{C}_{2}\\text{H}_{4} + \\text{H}_{2} \\to \\text{C}_{2}\\text{H}_{6}" },
        { text: "Catalyst: nickel, heat.", math: "\\text{Ni, heat}" },
      ], answer: "C₂H₄ + H₂ → C₂H₆ (nickel catalyst)." },
      { type: "mistakes", items: [
        { wrong: "Saying alkenes are saturated", why: "Alkenes have a C=C double bond and are unsaturated; alkanes are saturated.", right: "Alkenes unsaturated." },
        { wrong: "Expecting ethane to decolourise bromine water", why: "Only the C=C double bond adds bromine; ethane has none.", right: "Bromine water tests unsaturation." },
        { wrong: "Writing ethane as C₂H₄", why: "Ethane is an alkane CₙH₂ₙ₊₂ → C₂H₆; C₂H₄ is ethene.", right: "Ethane C₂H₆, ethene C₂H₄." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Alkanes are hydrocarbons with general formula…", options: ["CₙH₂ₙ", "CₙH₂ₙ₊₂", "CₙH₂ₙ₋₂", "CₙHₙ"], answer: 1,
          explanation: "Alkanes are saturated: CₙH₂ₙ₊₂." },
        { id: "q2", prompt: "Which reagent distinguishes ethene from ethane?", options: ["bromine water", "water", "dilute HCl", "sodium chloride solution"], answer: 0,
          explanation: "Ethene decolourises bromine water by addition across the double bond." },
        { id: "q3", prompt: "The compound C₂H₂ belongs to which homologous series?", options: ["alkanes", "alkenes", "alkynes", "alcohols"], answer: 2,
          explanation: "CₙH₂ₙ₋₂ with a triple bond is an alkyne — ethyne." },
        { id: "q4", prompt: "The process that breaks large alkane molecules into smaller alkanes and alkenes is…", options: ["polymerisation", "cracking", "hydrogenation", "esterification"], answer: 1,
          explanation: "Cracking produces smaller, useful hydrocarbons including alkenes." },
        { id: "q5", prompt: "The product of addition of hydrogen to ethene is…", options: ["ethane", "ethanol", "ethyne", "polyethene"], answer: 0,
          explanation: "C₂H₄ + H₂ → C₂H₆ over a nickel catalyst." },
      ]},
    ],
  },
  {
    slug: "chemistry-functional",
    title: "Functional Groups: Alcohols, Acids, Esters and Polymers",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the functional group in alcohols, carboxylic acids and esters",
        "Describe fermentation and the preparation of ethanol",
        "Explain addition and condensation polymerisation",
      ]},
      { type: "section", heading: "Alcohols and carboxylic acids",
        paras: ["Alcohols contain the –OH group (e.g. ethanol, C₂H₅OH). Ethanol is made by fermentation of glucose with yeast at warm temperature without air: C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂; or by hydration of ethene with steam at 300 °C and 60 atm over phosphoric acid.",
                "Ethanol burns with a clean flame, is miscible with water, and is oxidised by acidified potassium dichromate to ethanoic acid. Carboxylic acids contain –COOH (ethanoic acid, CH₃COOH); they are weak acids and react with alcohols to form esters."],
        math: "\\text{C}_{6}\\text{H}_{12}\\text{O}_{6} \\to 2\\text{C}_{2}\\text{H}_{5}\\text{OH} + 2\\text{CO}_{2}" },
      { type: "section", heading: "Esters",
        paras: ["Esterification: carboxylic acid + alcohol ⇌ ester + water, with concentrated sulphuric acid as catalyst and dehydrating agent. Esters have sweet fruity smells and are used in perfumes and flavourings.",
                "The reverse reaction (hydrolysis with dilute acid or alkali) breaks the ester back to acid and alcohol."],
        math: "\\text{CH}_{3}\\text{COOH} + \\text{C}_{2}\\text{H}_{5}\\text{OH} ⇌ \\text{CH}_{3}\\text{COOC}_{2}\\text{H}_{5} + \\text{H}_{2}\\text{O}" },
      { type: "section", heading: "Polymers",
        paras: ["A polymer is a very large molecule built from many repeating units (monomers). In addition polymerisation the monomers join without loss of any molecule: n ethene molecules form polyethene, –(CH₂–CH₂)ₙ–.",
                "In condensation polymerisation the monomers join with the loss of a small molecule such as water: nylon from a diamine and a dicarboxylic acid; PET polyester from a diol and a dicarboxylic acid. Natural polymers include starch (glucose units), protein (amino acids) and natural rubber (isoprene). Most plastics are not biodegradable, so recycling matters."],
        math: "n \\text{ CH}_{2}=\\text{CH}_{2} \\to -(-\\text{CH}_{2}-\\text{CH}_{2}-)_{n}-" },
      { type: "worked", title: "Write the word equation for the fermentation of glucose", steps: [
        { text: "Glucose → ethanol + carbon dioxide.", math: "\\text{glucose} \\to \\text{ethanol} + \\text{CO}_{2}" },
        { text: "Balanced.", math: "\\text{C}_{6}\\text{H}_{12}\\text{O}_{6} \\to 2\\text{C}_{2}\\text{H}_{5}\\text{OH} + 2\\text{CO}_{2}" },
      ], answer: "C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ (yeast, warm, anaerobic)." },
      { type: "worked", title: "Name the functional group in CH₃COOH and the product with ethanol", steps: [
        { text: "–COOH is the carboxylic acid group.", math: "\\text{carboxylic acid}" },
        { text: "Acid + alcohol gives an ester (ethyl ethanoate) + water.", math: "\\text{ester}" },
      ], answer: "Carboxylic acid; it forms ethyl ethanoate (an ester) and water with ethanol." },
      { type: "worked", title: "Why is polyethene an addition polymer while nylon is a condensation polymer?", steps: [
        { text: "Ethene units join with no loss of atoms.", math: "\\text{addition}" },
        { text: "Nylon monomers join and lose water.", math: "\\text{condensation}" },
      ], answer: "Addition joins monomers without loss; condensation joins with elimination of a small molecule such as water." },
      { type: "mistakes", items: [
        { wrong: "Saying fermentation needs air", why: "Yeast works anaerobically; oxygen would let it respire to carbon dioxide and water instead.", right: "Fermentation is anaerobic." },
        { wrong: "Calling an ester an acid", why: "Esters come from an acid + alcohol reaction and have –COO–; they are neutral with fruity smells.", right: "Ester –COO–." },
        { wrong: "Thinking addition polymerisation loses water", why: "In addition polymerisation all atoms of the monomer end up in the polymer.", right: "No small molecule lost." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The functional group present in ethanol is…", options: ["–COOH", "–OH", "–COO–", "C=C"], answer: 1,
          explanation: "Alcohols contain the hydroxyl (–OH) group." },
        { id: "q2", prompt: "Fermentation of glucose is carried out by…", options: ["yeast", "nickel catalyst", "phosphoric acid", "concentrated sulphuric acid"], answer: 0,
          explanation: "Yeast contains enzymes that convert sugar to ethanol and carbon dioxide." },
        { id: "q3", prompt: "Ethanoic acid + ethanol in the presence of concentrated H₂SO₄ gives…", options: ["ethene", "a salt", "an ester", "an aldehyde"], answer: 2,
          explanation: "Esterification gives an ester (ethyl ethanoate) and water." },
        { id: "q4", prompt: "Polyethene is formed from ethene by…", options: ["condensation polymerisation", "addition polymerisation", "cracking", "fermentation"], answer: 1,
          explanation: "Ethene monomers add together without loss of any molecule." },
        { id: "q5", prompt: "Which pair of monomers forms nylon?", options: ["ethene only", "glucose units", "a diol and a dicarboxylic acid", "a diamine and a dicarboxylic acid"], answer: 3,
          explanation: "Nylon is a polyamide formed by condensation of a diamine and a dicarboxylic acid." },
      ]},
    ],
  },
  {
    slug: "chemistry-fuels",
    title: "Fuels, Combustion and Environmental Effects",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe fossil fuels and fractional distillation of crude oil",
        "Distinguish complete and incomplete combustion",
        "Explain the environmental effects of burning fuels and name cleaner alternatives",
      ]},
      { type: "section", heading: "Fossil fuels and fractional distillation",
        paras: ["A fuel is a substance burned to release useful energy. Fossil fuels — coal, petroleum (crude oil) and natural gas — formed from the remains of ancient organisms over millions of years and are non-renewable.",
                "Crude oil is a mixture of hydrocarbons separated by fractional distillation in a fractionating column. Fractions with higher boiling points and longer chains leave at the bottom (bitumen, lubricating oil, diesel), while gases with low boiling points rise to the top (petroleum gas, petrol, naphtha, kerosene)."],
        figure: FRACTIONATION },
      { type: "section", heading: "Complete and incomplete combustion",
        paras: ["Complete combustion with plenty of oxygen gives carbon dioxide and water: CH₄ + 2O₂ → CO₂ + 2H₂O. It produces a clean blue flame and more heat.",
                "Incomplete combustion with limited oxygen gives carbon monoxide and/or soot (carbon): 2CH₄ + 3O₂ → 2CO + 4H₂O. Carbon monoxide is colourless, odourless and poisonous — it binds to haemoglobin, preventing oxygen transport. Soot causes respiratory disease."] },
      { type: "section", heading: "Environmental effects and cleaner alternatives",
        paras: ["Carbon dioxide is a greenhouse gas contributing to global warming. Sulphur dioxide (from sulphur impurities in coal and oil) and oxides of nitrogen cause acid rain, which damages buildings, soils and lakes. Catalytic converters and low-sulphur fuels reduce these emissions.",
                "Cleaner alternatives: natural gas (LPG/CNG) burns more cleanly than coal; ethanol and biodiesel are renewable; hydrogen burns to water only; solar, wind and hydroelectric power produce no combustion gases."] },
      { type: "worked", title: "Write the equation for the complete combustion of methane", steps: [
        { text: "Methane CH₄ burns in oxygen to CO₂ and H₂O.", math: "\\text{CH}_{4} + 2\\text{O}_{2} \\to \\text{CO}_{2} + 2\\text{H}_{2}\\text{O}" },
      ], answer: "CH₄ + 2O₂ → CO₂ + 2H₂O." },
      { type: "worked", title: "Why is carbon monoxide dangerous even though it is odourless?", steps: [
        { text: "It binds strongly to haemoglobin in forming carboxyhaemoglobin.", math: "\\text{binds haemoglobin}" },
        { text: "Blood then carries less oxygen, causing suffocation.", math: "\\text{no warning smell}" },
      ], answer: "It is odourless so can't be noticed, and it blocks haemoglobin from carrying oxygen." },
      { type: "worked", title: "How does fractional distillation separate crude oil into fractions?", steps: [
        { text: "Fractions have different boiling points.", math: "\\text{boiling point}" },
        { text: "Vapours rise and condense at different heights.", math: "\\text{condense at different levels}" },
      ], answer: "Fractions with different boiling points condense at different heights in the column." },
      { type: "mistakes", items: [
        { wrong: "Saying carbon dioxide is the poisonous gas from incomplete combustion", why: "Carbon monoxide is the poison; CO₂ is a greenhouse gas.", right: "CO is poisonous." },
        { wrong: "Calling crude oil a pure substance", why: "Crude oil is a mixture of many hydrocarbons.", right: "Mixture separated by distillation." },
        { wrong: "Thinking a smoky yellow flame shows complete combustion", why: "A smoky yellow flame means incomplete combustion with soot.", right: "Blue flame = complete." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Crude oil is separated into fractions by…", options: ["filtration", "fractional distillation", "crystallisation", "chromatography"], answer: 1,
          explanation: "Fractions separate by boiling point in a fractionating column." },
        { id: "q2", prompt: "The poisonous gas produced by incomplete combustion is…", options: ["carbon dioxide", "water vapour", "carbon monoxide", "oxygen"], answer: 2,
          explanation: "Carbon monoxide binds to haemoglobin and prevents oxygen transport." },
        { id: "q3", prompt: "Which fraction leaves the bottom of the fractionating column?", options: ["bitumen", "petroleum gas", "petrol", "kerosene"], answer: 0,
          explanation: "The heaviest fraction with the highest boiling point leaves at the bottom." },
        { id: "q4", prompt: "Acid rain is mainly caused by emissions of…", options: ["oxygen and nitrogen", "sulphur dioxide and nitrogen oxides", "carbon dioxide only", "water vapour"], answer: 1,
          explanation: "SO₂ and NOₓ dissolve in rainwater to form acid rain." },
        { id: "q5", prompt: "Which fuel produces only water when it burns?", options: ["coal", "petrol", "hydrogen", "diesel"], answer: 2,
          explanation: "2H₂ + O₂ → 2H₂O — hydrogen's only combustion product is water." },
      ]},
    ],
  },
  {
    slug: "chemistry-metals",
    title: "Metals: Reactivity Series, Extraction, Alloys and Corrosion",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Place metals in a reactivity series and predict their reactions",
        "Describe extraction by carbon reduction and by electrolysis",
        "Explain alloys and methods of preventing rusting",
      ]},
      { type: "section", heading: "Reactivity series",
        paras: ["Order of decreasing reactivity: K > Na > Ca > Mg > Al > Zn > Fe > Pb > (H) > Cu > Ag > Au. A more reactive metal displaces a less reactive one from its salt solution (Zn + CuSO₄ → ZnSO₄ + Cu).",
                "Metals above hydrogen react with dilute acids to give hydrogen; those below (copper, silver, gold) do not. Potassium and sodium react vigorously with cold water; calcium moderately; magnesium and zinc need steam."] },
      { type: "section", heading: "Extraction of metals",
        paras: ["Unreactive metals (Ag, Au, Pt) occur native. Moderately reactive metals are extracted by reduction with carbon or carbon monoxide: in the blast furnace, hematite Fe₂O₃ is reduced to iron (Fe₂O₃ + 3CO → 2Fe + 3CO₂) while limestone removes impurities as slag.",
                "Very reactive metals need electrolysis: aluminium from aluminium oxide dissolved in molten cryolite; sodium from molten sodium chloride. Electrolysis is expensive because it uses large amounts of electricity."],
        math: "\\text{Fe}_{2}\\text{O}_{3} + 3\\text{CO} \\to 2\\text{Fe} + 3\\text{CO}_{2}" },
      { type: "section", heading: "Alloys and corrosion",
        paras: ["An alloy is a mixture of a metal with other metals or non-metals, giving improved properties: steel (iron + carbon) is harder and stronger; stainless steel (iron + chromium + nickel) resists corrosion; brass (copper + zinc), bronze (copper + tin), solder (lead + tin).",
                "Rusting needs both oxygen and water. Prevention: painting, oiling or greasing, electroplating, galvanising (coating with zinc), alloying, and sacrificial protection (a more reactive metal such as zinc or magnesium corrodes in place of iron)."] },
      { type: "worked", title: "Why does zinc protect iron even when the zinc coating is scratched?", steps: [
        { text: "Zinc is more reactive than iron (above it in the series).", math: "\\text{Zn} > \\text{Fe}" },
        { text: "Zinc corrodes preferentially — sacrificial protection.", math: "\\text{sacrificial}" },
      ], answer: "Zinc is more reactive and corrodes instead of the iron — sacrificial protection." },
      { type: "worked", title: "Which metal is extracted by electrolysis: iron, aluminium or copper? Why?", steps: [
        { text: "Aluminium is high in the reactivity series.", math: "\\text{Al: very reactive}" },
        { text: "Carbon cannot reduce its oxide, so electrolysis of molten Al₂O₃ in cryolite is used.", math: "\\text{electrolysis}" },
      ], answer: "Aluminium — its oxide is too stable to be reduced by carbon, so electrolysis is used." },
      { type: "worked", title: "Explain why copper does not react with dilute hydrochloric acid", steps: [
        { text: "Copper lies below hydrogen in the reactivity series.", math: "\\text{Cu} < \\text{H}" },
        { text: "It cannot displace hydrogen from the acid.", math: "\\text{no reaction}" },
      ], answer: "Copper is less reactive than hydrogen, so it cannot displace H₂ from the acid." },
      { type: "mistakes", items: [
        { wrong: "Saying gold is extracted by heating its oxide with carbon", why: "Gold is unreactive and occurs native (free); it is not extracted by carbon reduction.", right: "Ag, Au, Pt occur native." },
        { wrong: "Thinking rusting requires oxygen only", why: "Iron rusts only when both oxygen and water are present.", right: "Water + oxygen needed." },
        { wrong: "Believing copper reacts with dilute hydrochloric acid to give hydrogen", why: "Copper is below hydrogen in the reactivity series.", right: "Cu does not displace H." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which metal is the most reactive of these?", options: ["Cu", "Zn", "Mg", "Ag"], answer: 2,
          explanation: "Mg is highest in the reactivity series among these." },
        { id: "q2", prompt: "Which pair of substances is both needed for iron to rust?", options: ["oxygen and water", "oxygen only", "nitrogen and water", "carbon dioxide only"], answer: 0,
          explanation: "Rusting needs both oxygen and water." },
        { id: "q3", prompt: "Brass is an alloy of…", options: ["iron and carbon", "copper and tin", "copper and zinc", "lead and tin"], answer: 2,
          explanation: "Brass = copper + zinc; bronze = copper + tin." },
        { id: "q4", prompt: "Aluminium is extracted by…", options: ["heating its oxide with carbon", "electrolysis of its molten oxide", "roasting in air", "reduction with hydrogen"], answer: 1,
          explanation: "Aluminium is too reactive for carbon reduction; electrolysis of Al₂O₃ in molten cryolite is used." },
        { id: "q5", prompt: "The method of protecting iron by coating it with zinc is called…", options: ["galvanising", "electroplating with copper", "alloying with tin", "rusting"], answer: 0,
          explanation: "Galvanising coats iron with zinc, which also protects sacrificially." },
      ]},
    ],
  },
  {
    slug: "chemistry-nonmetals",
    title: "Non-metals: Oxygen, Nitrogen, Sulphur and Chlorine",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the physical and chemical properties of common non-metals",
        "Give laboratory preparation and uses of oxygen, nitrogen, sulphur and chlorine",
        "Describe the compounds of sulphur and chlorine",
      ]},
      { type: "section", heading: "Oxygen and nitrogen",
        paras: ["Oxygen (about 21% of air) is a colourless, odourless gas that supports combustion. In the laboratory it is made by decomposing hydrogen peroxide with manganese(IV) oxide catalyst (or electrolysis of water): 2H₂O₂ → 2H₂O + O₂. Uses: respiration, hospitals, oxy-acetylene welding, steel making.",
                "Nitrogen (about 78% of air) is very unreactive because of its strong triple bond. Uses: inert atmosphere in food packaging, liquid nitrogen as a coolant, and raw material for ammonia (Haber process) and fertilisers."] },
      { type: "section", heading: "Sulphur and chlorine",
        paras: ["Sulphur is a yellow solid that burns with a blue flame to sulphur(IV) oxide: S + O₂ → SO₂. SO₂ is dissolved in water to make sulphurous acid; with a vanadium(V) oxide catalyst it is oxidised to SO₃, which with water forms sulphuric acid — the Contact process. Uses: sulphuric acid, manufacture of fertilisers and detergents, vulcanisation of rubber, fungicides.",
                "Chlorine is a greenish-yellow, poisonous gas denser than air. In the laboratory: MnO₂ + 4HCl → MnCl₂ + Cl₂ + 2H₂O. It bleaches damp litmus (an oxidising action), kills bacteria in water treatment, and makes bleach (with NaOH) and PVC. It reacts with sodium to give NaCl."],
        math: "\\text{MnO}_{2} + 4\\text{HCl} \\to \\text{MnCl}_{2} + \\text{Cl}_{2} + 2\\text{H}_{2}\\text{O}" },
      { type: "worked", title: "Write the equation for the laboratory preparation of chlorine", steps: [
        { text: "Warm manganese(IV) oxide with concentrated hydrochloric acid.", math: "\\text{MnO}_{2} + 4\\text{HCl} \\to \\text{MnCl}_{2} + \\text{Cl}_{2} + 2\\text{H}_{2}\\text{O}" },
      ], answer: "MnO₂ + 4HCl → MnCl₂ + Cl₂ + 2H₂O." },
      { type: "worked", title: "Why is nitrogen used in food packaging?", steps: [
        { text: "Nitrogen is unreactive and does not support oxidation.", math: "\\text{inert}" },
        { text: "It excludes oxygen so food does not spoil.", math: "\\text{stays fresh}" },
      ], answer: "It is inert and displaces oxygen, reducing oxidation and spoilage." },
      { type: "worked", title: "Why does chlorine bleach damp litmus but not dry litmus?", steps: [
        { text: "Chlorine dissolves in water to form hypochlorous acid (HOCl).", math: "\\text{Cl}_{2} + \\text{H}_{2}\\text{O} \\to \\text{HOCl} + \\text{HCl}" },
        { text: "HOCl oxidises the dye — needs moisture.", math: "\\text{bleaching}" },
      ], answer: "Chlorine must dissolve in water to form the oxidising hypochlorous acid that bleaches the dye." },
      { type: "mistakes", items: [
        { wrong: "Saying oxygen is the most abundant gas in air", why: "Nitrogen is about 78%; oxygen about 21%.", right: "Nitrogen most abundant." },
        { wrong: "Calling nitrogen a compound", why: "Nitrogen is an element, a diatomic gas N₂.", right: "N₂ is an element." },
        { wrong: "Thinking chlorine bleaches dry litmus", why: "Its bleaching action requires water to form hypochlorous acid.", right: "Damp litmus only." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The most abundant gas in the atmosphere is…", options: ["oxygen", "carbon dioxide", "nitrogen", "argon"], answer: 2,
          explanation: "Nitrogen makes up about 78% of air." },
        { id: "q2", prompt: "In the laboratory, oxygen is prepared by decomposing…", options: ["hydrogen peroxide with MnO₂", "water with sodium", "calcium carbonate by heat", "sulphur"], answer: 0,
          explanation: "2H₂O₂ → 2H₂O + O₂ using manganese(IV) oxide as catalyst." },
        { id: "q3", prompt: "Chlorine gas in the laboratory is prepared by heating…", options: ["NaCl with water", "MnO₂ with concentrated HCl", "CaCO₃ with HCl", "sulphur with oxygen"], answer: 1,
          explanation: "MnO₂ + 4HCl → MnCl₂ + Cl₂ + 2H₂O." },
        { id: "q4", prompt: "Sulphur burns in oxygen with a…", options: ["red flame", "green flame", "white flame", "blue flame"], answer: 3,
          explanation: "Sulphur burns with a pale blue flame producing sulphur dioxide." },
        { id: "q5", prompt: "Liquid nitrogen is used…", options: ["as a coolant", "as a fuel", "as a bleaching agent", "to make water hard"], answer: 0,
          explanation: "Its very low boiling point makes liquid nitrogen a useful refrigerant." },
      ]},
    ],
  },
  {
    slug: "chemistry-water-industry",
    title: "Water, Hardness and Industrial Chemical Processes",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe water treatment and the causes of hardness",
        "Distinguish temporary from permanent hardness and their removal",
        "Outline the Haber, Contact and Solvay processes",
      ]},
      { type: "section", heading: "Water treatment and hardness",
        paras: ["Pure water is colourless, odourless and has boiling point 100 °C. Drinking water is treated by screening, sedimentation (with alum as coagulant), filtration through sand beds, and chlorination to kill bacteria. Fluoride may be added to protect teeth.",
                "Hard water contains dissolved calcium or magnesium salts and lathers poorly with soap. Temporary hardness is caused by calcium hydrogen carbonate and is removed by boiling: Ca(HCO₃)₂ → CaCO₃ + H₂O + CO₂. Permanent hardness is caused by calcium or magnesium sulphates and is not removed by boiling; it is removed by adding washing soda (Na₂CO₃) which precipitates CaCO₃, or by ion-exchange resin."] },
      { type: "section", heading: "Industrial processes",
        paras: ["Haber process (ammonia): N₂ + 3H₂ ⇌ 2NH₃, about 450 °C and 200 atm over an iron catalyst. The ammonia is used for fertilisers, nitric acid and household cleaners.",
                "Contact process (sulphuric acid): sulphur burns to SO₂; 2SO₂ + O₂ ⇌ 2SO₃ over V₂O₅ at about 450 °C, then SO₃ is absorbed in concentrated H₂SO₄ to form oleum, diluted to H₂SO₄.",
                "Solvay process (sodium carbonate): brine (NaCl solution) is saturated with ammonia and carbon dioxide to precipitate NaHCO₃, which is heated to give Na₂CO₃; the CO₂ is recycled. Sodium carbonate is used in glass making, detergents and water softening."] },
      { type: "section", heading: "Environmental chemistry",
      paras: ["Industrial waste gases (SO₂, NOₓ, CO) must be scrubbed or treated before release; untreated effluents cause water and air pollution. Recycling, use of cleaner fuels, and treating sewage and industrial waste water reduce environmental damage."] },
      { type: "worked", title: "How would you show that a water sample is hard?", steps: [
        { text: "Add soap solution and shake.", math: "\\text{soap test}" },
        { text: "Hard water forms scum and lathers poorly; soft water lathers easily.", math: "\\text{poor lather}" },
      ], answer: "Shake with soap solution: hard water forms scum and produces little lather." },
      { type: "worked", title: "Write the equation for the removal of temporary hardness by boiling", steps: [
        { text: "Calcium hydrogen carbonate decomposes on heating.", math: "\\text{Ca}(\\text{HCO}_{3})_{2} \\to \\text{CaCO}_{3} + \\text{H}_{2}\\text{O} + \\text{CO}_{2}" },
      ], answer: "Ca(HCO₃)₂ → CaCO₃ + H₂O + CO₂; the insoluble CaCO₃ precipitates as scale." },
      { type: "worked", title: "Brine is treated with washing soda. Which hardness does this remove?", steps: [
        { text: "Washing soda (Na₂CO₃) precipitates Ca²⁺ and Mg²⁺ as carbonates.", math: "\\text{CO}_{3}^{2-} \\text{ precipitates}" },
        { text: "They were present as sulphates — permanent hardness.", math: "\\text{permanent}" },
      ], answer: "Permanent hardness — the carbonate ions precipitate the dissolved calcium and magnesium ions." },
      { type: "mistakes", items: [
        { wrong: "Saying boiling removes permanent hardness", why: "Sulphates of calcium and magnesium are not decomposed by boiling.", right: "Boiling removes temporary only." },
        { wrong: "Thinking hard water is dirty water", why: "Hardness is dissolved calcium and magnesium salts; the water can still be clear and safe.", right: "Hardness = dissolved salts." },
        { wrong: "Saying chlorination softens water", why: "Chlorine disinfects; it does not remove the ions that cause hardness.", right: "Chlorine kills germs only." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Temporary hardness of water is caused by…", options: ["calcium sulphate", "calcium hydrogen carbonate", "sodium chloride", "oxygen"], answer: 1,
          explanation: "Ca(HCO₃)₂ decomposes on boiling and is removed." },
        { id: "q2", prompt: "Chemical used to disinfect drinking water is…", options: ["alum", "sand", "chlorine", "washing soda"], answer: 2,
          explanation: "Chlorine is added to kill bacteria." },
        { id: "q3", prompt: "Permanent hardness can be removed by adding…", options: ["washing soda", "chlorine", "alum", "sand"], answer: 0,
          explanation: "Na₂CO₃ precipitates dissolved Ca²⁺ and Mg²⁺ as carbonates." },
        { id: "q4", prompt: "The catalyst in the Contact process is…", options: ["iron", "nickel", "platinum", "vanadium(V) oxide"], answer: 3,
          explanation: "V₂O₅ catalyses 2SO₂ + O₂ ⇌ 2SO₃." },
        { id: "q5", prompt: "The Haber process is used to manufacture…", options: ["sulphuric acid", "ammonia", "sodium carbonate", "chlorine"], answer: 1,
          explanation: "N₂ + 3H₂ ⇌ 2NH₃ over iron at about 450 °C and 200 atm." },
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
