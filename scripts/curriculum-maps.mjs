/**
 * Objective maps for Academy subjects, and the coverage they imply.
 *
 * Mathematics is the only subject with a map that has been lived with for a while. English and
 * Biology maps below are a first pass built from the public WAEC/NECO/JAMB syllabus structure;
 * they are the checklist reviewers work against, and they are expected to be corrected by a
 * teacher. A map that nobody has argued with is not yet trustworthy — but it is far better than
 * counting lessons and calling it coverage.
 */
export const MAPS = {
  mathematics: JSON.parse(process.env.MATHS_MAP || "[]"),
  english: [
    { id: "eng-comprehension", topic: "Comprehension: literal and inferential meaning", weight: "core" },
    { id: "eng-summary", topic: "Summary writing: selecting and compressing", weight: "core" },
    { id: "eng-vocab", topic: "Lexis and structure: vocabulary in context", weight: "core" },
    { id: "eng-grammar", topic: "Lexis and structure: grammar and usage", weight: "core" },
    { id: "eng-oral", topic: "Oral English: vowels, consonants, stress", weight: "core" },
    { id: "eng-essay", topic: "Continuous writing: narrative and descriptive", weight: "core" },
    { id: "eng-formal", topic: "Continuous writing: formal letters and articles", weight: "core" },
    { id: "eng-figures", topic: "Figures of speech and literary devices", weight: "supporting" },
  ],
  biology: [
    { id: "bio-cell", topic: "Cell structure and organisation", weight: "core" },
    { id: "bio-transport", topic: "Transport across membranes; osmosis", weight: "core" },
    { id: "bio-nutrition", topic: "Nutrition in plants and animals", weight: "core" },
    { id: "bio-respiration", topic: "Respiration and gaseous exchange", weight: "core" },
    { id: "bio-excretion", topic: "Excretion and homeostasis", weight: "core" },
    { id: "bio-reproduction", topic: "Reproduction in plants and animals", weight: "core" },
    { id: "bio-genetics", topic: "Genetics and variation", weight: "core" },
    { id: "bio-ecology", topic: "Ecology and ecosystems", weight: "core" },
    { id: "bio-micro", topic: "Micro-organisms and disease", weight: "supporting" },
  ],
  physics: [
    { id: "phy-measurement", topic: "Measurement and units", weight: "core" },
    { id: "phy-motion", topic: "Motion: speed, velocity, acceleration", weight: "core" },
    { id: "phy-forces", topic: "Forces and Newton's laws", weight: "core" },
    { id: "phy-energy", topic: "Work, energy, power and machines", weight: "core" },
  ],
};

/** Which objectives a published slug satisfies. Keyword matching, deliberately conservative. */
export const MATCHERS = {
  english: [
    [/comprehension|inference|passage/, ["eng-comprehension"]],
    [/summary/, ["eng-summary"]],
    [/vocabulary|vocab|context/, ["eng-vocab"]],
    [/grammar|tense|concord|punctuation/, ["eng-grammar"]],
    [/oral|stress|vowel|consonant/, ["eng-oral"]],
    [/narrative|descriptive|essay/, ["eng-essay"]],
    [/formal|letter|article/, ["eng-formal"]],
    [/figure|metaphor|simile|literary/, ["eng-figures"]],
  ],
  biology: [
    [/cell/, ["bio-cell"]],
    [/osmosis|diffusion|transport|membrane/, ["bio-transport"]],
    [/nutrition|photosynthesis|digestion/, ["bio-nutrition"]],
    [/respiration|gaseous/, ["bio-respiration"]],
    [/excretion|homeostasis|kidney/, ["bio-excretion"]],
    [/reproduction|flower|pollination|genital/, ["bio-reproduction"]],
    [/genetic|heredity|mendel/, ["bio-genetics"]],
    [/ecology|ecosystem|food-chain/, ["bio-ecology"]],
    [/micro|bacteria|virus|disease/, ["bio-micro"]],
  ],
  physics: [
    [/measurement|unit/, ["phy-measurement"]],
    [/motion|kinematic|velocity|acceleration/, ["phy-motion"]],
    [/force|newton|friction|momentum/, ["phy-forces"]],
    [/energy|power|machine|work/, ["phy-energy"]],
  ],
};

export function coverageFor(subject, slugs) {
  const map = MAPS[subject] ?? [];
  const rules = MATCHERS[subject] ?? [];
  const hit = new Set();
  for (const slug of slugs) {
    for (const [re, ids] of rules) if (re.test(slug)) ids.forEach((i) => hit.add(i));
  }
  return {
    subject,
    mapped: map.length,
    implemented: hit.size,
    gaps: map.filter((m) => !hit.has(m.id)),
  };
}
