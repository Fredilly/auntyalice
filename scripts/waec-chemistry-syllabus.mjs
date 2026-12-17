/**
 * WAEC Chemistry syllabus, as sections and items, mapped to the lesson that teaches each
 * (null where nothing does yet). First pass from the published WAEC Chemistry structure —
 * a checklist for reviewers, to be corrected by a chemistry teacher.
 */
export const WAEC_CHEMISTRY = [
  { section: "Separation techniques and laboratory practice", items: [
    { id: "chem-lab", item: "Laboratory safety, apparatus and basic techniques", slug: "chemistry-separation" },
    { id: "chem-separation", item: "Separation techniques: filtration, crystallisation, distillation, chromatography", slug: "chemistry-separation" },
    { id: "chem-purity", item: "Criteria of purity; melting and boiling points", slug: "chemistry-purity" },
  ]},
  { section: "Particulate nature of matter", items: [
    { id: "chem-particles", item: "Atoms, molecules, ions; kinetic theory", slug: "chemistry-matter" },
    { id: "chem-states", item: "States of matter and changes of state", slug: "chemistry-matter" },
    { id: "chem-gas-laws", item: "Gas laws: Boyle, Charles, general gas equation", slug: "chemistry-gas-laws" },
  ]},
  { section: "Atomic structure and the periodic table", items: [
    { id: "chem-atomic", item: "Atomic structure: protons, neutrons, electrons, isotopes", slug: "chemistry-atomic" },
    { id: "chem-electrons", item: "Electronic configuration and periodicity", slug: "chemistry-atomic" },
    { id: "chem-periodic", item: "The periodic table: groups, periods, trends", slug: "chemistry-periodic" },
    { id: "chem-bonding", item: "Chemical bonding: ionic, covalent, metallic", slug: "chemistry-bonding" },
  ]},
  { section: "Stoichiometry and the mole", items: [
    { id: "chem-mole", item: "Mole concept, Avogadro constant, molar mass", slug: "chemistry-mole" },
    { id: "chem-formulae", item: "Empirical and molecular formulae; percentage composition", slug: "chemistry-mole" },
    { id: "chem-equations", item: "Balancing equations and calculations from equations", slug: "chemistry-equations" },
    { id: "chem-solutions", item: "Solutions: concentration, molarity, dilution, titration", slug: "chemistry-solutions" },
  ]},
  { section: "Energy and reaction rates", items: [
    { id: "chem-energetics", item: "Energy changes: exothermic, endothermic, enthalpy", slug: "chemistry-energetics-rates" },
    { id: "chem-rates", item: "Rates of reaction and factors affecting them", slug: "chemistry-energetics-rates" },
    { id: "chem-equilibrium", item: "Chemical equilibrium and Le Chatelier's principle", slug: "chemistry-equilibrium" },
  ]},
  { section: "Acids, bases and salts", items: [
    { id: "chem-acids", item: "Acids and bases: properties, pH, indicators", slug: "chemistry-acids" },
    { id: "chem-salts", item: "Salts: preparation, solubility, hydrolysis", slug: "chemistry-salts" },
    { id: "chem-buffer", item: "Buffers and standard solutions", slug: "chemistry-acids" },
  ]},
  { section: "Redox, electrochemistry and organic chemistry", items: [
    { id: "chem-redox", item: "Oxidation and reduction; redox reactions", slug: "chemistry-redox" },
    { id: "chem-electrolysis", item: "Electrolysis and electrochemical cells", slug: "chemistry-electrolysis" },
    { id: "chem-organic", item: "Hydrocarbons: alkanes, alkenes, alkynes", slug: "chemistry-organic" },
    { id: "chem-functional", item: "Functional groups: alcohols, acids, esters, polymers", slug: "chemistry-functional" },
    { id: "chem-fuels", item: "Fuels, combustion and environmental effects", slug: "chemistry-fuels" },
  ]},
  { section: "Metals, non-metals and industrial chemistry", items: [
    { id: "chem-metals", item: "Metals: reactivity series, extraction, alloys, corrosion", slug: "chemistry-metals" },
    { id: "chem-nonmetals", item: "Non-metals: nitrogen, oxygen, sulphur, chlorine and their compounds", slug: "chemistry-nonmetals" },
    { id: "chem-water", item: "Water, hardness and purification", slug: "chemistry-water-industry" },
    { id: "chem-industry", item: "Industrial processes: Haber, Contact, Solvay; environmental chemistry", slug: "chemistry-water-industry" },
  ]},
];

export const CHEMISTRY_TOTAL = WAEC_CHEMISTRY.reduce((n, s) => n + s.items.length, 0);
export const CHEMISTRY_COVERED = WAEC_CHEMISTRY.reduce((n, s) => n + s.items.filter((i) => i.slug).length, 0);
