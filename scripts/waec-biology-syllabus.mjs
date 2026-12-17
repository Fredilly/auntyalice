/**
 * WAEC Biology syllabus, as sections and items, each mapped to the lesson that teaches it
 * (slug) or null where nothing does. First pass from the published WAEC Biology structure
 * (Diversity of organisms · Form and function · Ecology · Genetics and evolution).
 *
 * This replaces the earlier 9-topic checklist, which called the subject "9/9 complete"
 * while most of the official structure had no objective at all.
 */
export const WAEC_BIOLOGY = [
  { section: "Diversity of organisms", items: [
    { id: "bio-living", item: "Characteristics of living organisms", slug: "biology-classification" },
    { id: "bio-classification", item: "Classification: kingdoms, binomial nomenclature", slug: "biology-classification" },
    { id: "bio-viruses", item: "Viruses: structure, reproduction, diseases", slug: "biology-microorganisms" },
    { id: "bio-bacteria", item: "Bacteria: structure, nutrition, economic importance", slug: "biology-microorganisms" },
    { id: "bio-fungi", item: "Fungi: structure, reproduction, uses and harm", slug: "biology-microorganisms" },
    { id: "bio-protists", item: "Protists (Protozoa, algae): features and examples", slug: "biology-protists" },
    { id: "bio-plants-diversity", item: "Plants: thallophytes, bryophytes, pteridophytes, spermatophytes", slug: "biology-plant-diversity" },
    { id: "bio-animals-diversity", item: "Animals: invertebrates and vertebrates, major phyla", slug: "biology-animal-diversity" },
  ]},
  { section: "Form and function", items: [
    { id: "bio-cell", item: "Cell structure and organisation; cell properties", slug: "biology-cell-structure" },
    { id: "bio-transport", item: "Transport across membranes: diffusion, osmosis, active transport", slug: "biology-transport" },
    { id: "bio-plant-transport", item: "Transport in plants: xylem, phloem, root absorption, transpiration", slug: "biology-plant-transport" },
    { id: "bio-animal-transport", item: "Transport in animals: blood, circulation, lymphatic system", slug: "biology-animal-transport" },
    { id: "bio-nutrition-plants", item: "Nutrition in plants: photosynthesis, mineral requirements", slug: "photosynthesis" },
    { id: "bio-nutrition-animals", item: "Nutrition in animals: dentition, digestion, food substances", slug: "biology-animal-nutrition" },
    { id: "bio-respiration", item: "Respiration and gaseous exchange", slug: "biology-respiration" },
    { id: "bio-excretion", item: "Excretion and homeostasis", slug: "biology-excretion" },
    { id: "bio-coordination", item: "Coordination: nervous system, sense organs, hormones", slug: "biology-coordination" },
    { id: "bio-support", item: "Support and movement: skeleton, muscles, joints", slug: "biology-support-movement" },
    { id: "bio-reproduction-plants", item: "Reproduction in plants: flowers, pollination, seeds, fruits", slug: "biology-reproduction" },
    { id: "bio-reproduction-animals", item: "Reproduction in animals and humans; menstrual cycle, growth", slug: "biology-reproduction" },
    { id: "bio-health", item: "Health and disease: pathogens, immunity, drugs, first aid", slug: "biology-microorganisms" },
  ]},
  { section: "Ecology", items: [
    { id: "bio-ecosystem", item: "Ecology: habitats, populations, communities, ecosystems", slug: "biology-ecology" },
    { id: "bio-ecofactors", item: "Ecological factors: abiotic and biotic; population estimation", slug: "biology-ecology" },
    { id: "bio-energy-flow", item: "Food chains, webs, trophic levels and energy flow", slug: "biology-ecology" },
    { id: "bio-cycles", item: "Nutrient cycles: carbon, nitrogen, water", slug: "biology-ecology" },
    { id: "bio-conservation", item: "Conservation and pollution; effects of human activity", slug: "biology-conservation" },
  ]},
  { section: "Genetics and evolution", items: [
    { id: "bio-variation", item: "Variation: continuous, discontinuous, causes", slug: "biology-genetics" },
    { id: "bio-heredity", item: "Heredity: monohybrid and test crosses, sex determination", slug: "biology-genetics" },
    { id: "bio-mutation", item: "Mutation and genetic disorders", slug: "biology-genetics" },
    { id: "bio-adaptation", item: "Adaptation and evolution; natural selection", slug: "biology-adaptation-evolution" },
  ]},
];

export const BIOLOGY_TOTAL = WAEC_BIOLOGY.reduce((n, s) => n + s.items.length, 0);
export const BIOLOGY_COVERED = WAEC_BIOLOGY.reduce((n, s) => n + s.items.filter((i) => i.slug).length, 0);
