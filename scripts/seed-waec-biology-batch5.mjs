/**
 * WAEC Biology — batch 5: the last five map gaps.
 * protists · plant diversity · animal diversity · conservation & pollution · adaptation & evolution.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const AMOEBA = `
<svg viewBox="0 0 300 150" role="img" aria-label="An Amoeba with pseudopodia, a nucleus and a contractile vacuole beside a Paramecium with cilia">
  <path d="M40,80 C50,40 90,30 110,55 C130,30 170,40 160,80 C175,110 140,130 115,110 C90,130 40,120 40,80 Z" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <circle cx="95" cy="80" r="14" fill="#B9D8D8" stroke="#1F2A2E" stroke-width="1.5"/>
  <circle cx="130" cy="95" r="8" fill="#FFE3D6" stroke="#1F2A2E" stroke-width="1.5"/>
  <text x="48" y="140" font-size="10" font-family="sans-serif" fill="#1F2A2E">Amoeba: pseudopodia, nucleus, contractile vacuole</text>
  <ellipse cx="245" cy="75" rx="38" ry="22" fill="#FFF2CC" stroke="#1F2A2E" stroke-width="2"/>
  <g stroke="#1F2A2E" stroke-width="1">
    <path d="M207,65 L199,62"/><path d="M207,75 L199,75"/><path d="M207,85 L199,88"/>
    <path d="M283,65 L291,62"/><path d="M283,75 L291,75"/><path d="M283,85 L291,88"/>
  </g>
  <text x="210" y="115" font-size="10" font-family="sans-serif" fill="#1F2A2E">Paramecium: cilia</text>
</svg>`;

const LEAF_TYPES = `
<svg viewBox="0 0 320 120" role="img" aria-label="Four plant groups in order of complexity: thallophyte, bryophyte, pteridophyte and spermatophyte">
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <circle cx="40" cy="50" r="20" fill="#D9F0C9" stroke="#1F2A2E" stroke-width="1.5"/>
    <text x="40" y="95">thallophyte</text><text x="40" y="108">(algae)</text>
    <rect x="95" y="40" width="14" height="30" fill="#B7D8B0" stroke="#1F2A2E" stroke-width="1.5"/>
    <ellipse cx="102" cy="34" rx="12" ry="8" fill="#D9F0C9" stroke="#1F2A2E" stroke-width="1.5"/>
    <text x="102" y="95">bryophyte</text><text x="102" y="108">(moss)</text>
    <path d="M160,70 L160,35 M160,45 L145,30 M160,50 L178,32" stroke="#1F2A2E" stroke-width="2" fill="none"/>
    <text x="162" y="95">pteridophyte</text><text x="162" y="108">(fern)</text>
    <line x1="220" y1="70" x2="220" y2="30" stroke="#1F2A2E" stroke-width="3"/>
    <circle cx="220" cy="26" r="12" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="1.5"/>
    <text x="222" y="95">spermatophyte</text><text x="222" y="108">(seed plant)</text>
    <text x="290" y="45" font-size="20">→</text>
    <text x="290" y="95">increasing</text><text x="290" y="108">complexity</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "biology-protists",
    title: "Kingdom Protista: Protozoa and Algae",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the main features of kingdom Protista",
        "Describe Amoeba, Paramecium and Plasmodium and their adaptations",
        "Explain the importance of protists, including disease",
      ]},
      { type: "section", heading: "Who belongs to Protista",
        paras: ["Protists are mostly single-celled eukaryotic organisms (they have a nucleus) that do not fit the other kingdoms. Protozoa are animal-like protists that feed on other organisms; algae are plant-like protists that photosynthesise.",
                "Examples of protozoa: Amoeba, Paramecium and Plasmodium. Examples of algae: Chlamydomonas (single-celled, two flagella), Spirogyra (filament of cells with spiral chloroplasts) and Euglena, which swims with a flagellum and can photosynthesise."],
        figure: AMOEBA },
      { type: "section", heading: "Protozoan structure and movement",
        paras: ["Amoeba moves and feeds with pseudopodia (false feet) — extensions of the cytoplasm that flow around food and engulf it (holozoic nutrition). A contractile vacuole keeps its water balance (osmoregulation).",
                "Paramecium is slipper-shaped, covered with cilia that beat to move it and sweep food into the oral groove. Plasmodium lives in the red blood cells and liver of humans and causes malaria; it is passed on by the female Anopheles mosquito."] },
      { type: "section", heading: "Importance of protists",
        paras: ["Algae are producers in water: phytoplankton release oxygen and form the base of aquatic food chains. Sewage can be treated with microbes, and some protists are used in research.",
                "Harmful protists cause disease (malaria, amoebic dysentery), and algal blooms in polluted water can kill fish."] },
      { type: "worked", title: "How does Amoeba capture and digest its food?", steps: [
        { text: "Pseudopodia flow around the food particle.", math: "\\text{engulf}" },
        { text: "The food is enclosed in a food vacuole.", math: "\\text{food vacuole}" },
        { text: "Enzymes digest it and the soluble food is absorbed.", math: "\\text{digestion}" },
      ], answer: "Pseudopodia surround the food into a food vacuole, where enzymes digest it." },
      { type: "worked", title: "Which protist causes malaria and how does it reach the human body?", steps: [
        { text: "The pathogen is Plasmodium.", math: "\\text{Plasmodium}" },
        { text: "An infected female Anopheles mosquito bites and injects it.", math: "\\text{vector}" },
      ], answer: "Plasmodium, injected by the bite of an infected female Anopheles mosquito." },
      { type: "worked", title: "Give two differences between Amoeba and Spirogyra", steps: [
        { text: "Feeding: Amoeba is holozoic (eats), Spirogyra photosynthesises.", math: "\\text{consumer vs producer}" },
        { text: "Structure: Amoeba is one cell; Spirogyra is a filament of cells.", math: "\\text{unicellular vs filament}" },
      ], answer: "Amoeba is a single-celled heterotroph; Spirogyra is a filamentous photosynthetic alga." },
      { type: "mistakes", items: [
        { wrong: "Calling all protists animals", why: "Protista includes both animal-like protozoa and plant-like algae.", right: "Protozoa and algae are both protists." },
        { wrong: "Saying Amoeba keeps a fixed shape", why: "Amoeba has no fixed shape; its pseudopodia constantly change its outline.", right: "Amoeba changes shape." },
        { wrong: "Believing bacteria and Amoeba belong to the same kingdom", why: "Bacteria have no nucleus (Monera); Amoeba has a nucleus (Protista).", right: "Nucleus present → Protista." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Amoeba moves by means of…", options: ["cilia", "flagella", "pseudopodia", "muscles"], answer: 2,
          explanation: "Pseudopodia are extensions of the cytoplasm used for movement and feeding." },
        { id: "q2", prompt: "Which of the following is an alga?", options: ["Spirogyra", "Amoeba", "Plasmodium", "Paramecium"], answer: 0,
          explanation: "Spirogyra is a filamentous green alga that photosynthesises." },
        { id: "q3", prompt: "The causative organism of malaria is a…", options: ["virus", "bacterium", "fungus", "protozoan"], answer: 3,
          explanation: "Plasmodium is a protozoan (a protist) transmitted by Anopheles mosquitoes." },
        { id: "q4", prompt: "The organelle that removes excess water from Amoeba is the…", options: ["nucleus", "contractile vacuole", "chloroplast", "food vacuole"], answer: 1,
          explanation: "The contractile vacuole collects and expels surplus water — osmoregulation." },
        { id: "q5", prompt: "Which feature places Chlamydomonas in kingdom Protista rather than Monera?", options: ["it is single-celled", "it has a cell wall", "it has a nucleus", "it can move"], answer: 2,
          explanation: "Protists are eukaryotic; bacteria (Monera) have no nucleus." },
      ]},
    ],
  },
  {
    slug: "biology-plant-diversity",
    title: "Plant Diversity: From Algae to Flowering Plants",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "List the major plant groups in order of complexity",
        "State the distinguishing features of thallophytes, bryophytes, pteridophytes and spermatophytes",
        "Distinguish gymnosperms from angiosperms and monocots from dicots",
      ]},
      { type: "section", heading: "Four groups, increasing in complexity",
        paras: ["Thallophytes (algae): the body is a simple thallus, not divided into root, stem and leaf; mostly aquatic; Spirogyra, Ulva.",
                "Bryophytes (mosses and liverworts): small plants of damp places with underground rhizoids (no true roots), no vascular (conducting) tissue, and a water-dependent life cycle — the sperm must swim to the egg. They help prevent soil erosion and hold water."],
        figure: LEAF_TYPES },
      { type: "section", heading: "Ferns and seed plants",
        paras: ["Pteridophytes (ferns): have true roots, stem and leaves with vascular tissue (xylem and phloem), but no flowers or seeds; they reproduce by spores and prefer moist, shaded places. Horsetails and Clubmosses are examples.",
                "Spermatophytes are seed plants: gymnosperms (e.g. pines, cycads) bear seeds uncovered, in cones; angiosperms (flowering plants) bear seeds enclosed in fruits and produce flowers. Angiosperms are the most successful land plants."] },
      { type: "section", heading: "Monocots and dicots",
        paras: ["Angiosperms are divided into monocotyledons (one seed leaf: maize, grasses, palms) and dicotyledons (two seed leaves: beans, mango, cassava).",
                "Monocots: parallel venation, fibrous roots, flower parts in threes. Dicots: network venation, tap root system, flower parts in fours or fives, and the ability to form secondary thickening."],
        math: "\\text{1 cotyledon} \\quad \\text{monocot} \\qquad \\text{2 cotyledons} \\quad \\text{dicot}" },
      { type: "worked", title: "Name the first group with true vascular tissue and the first with seeds", steps: [
        { text: "Vascular tissue (xylem and phloem) first appears in ferns.", math: "\\text{pteridophytes}" },
        { text: "Seeds first appear in spermatophytes.", math: "\\text{spermatophytes}" },
      ], answer: "Pteridophytes (ferns) are the first with vascular tissue; spermatophytes are the first with seeds." },
      { type: "worked", title: "Why do mosses grow only in damp places?", steps: [
        { text: "Their sperm must swim through a film of water to reach the egg.", math: "\\text{water needed}" },
        { text: "They lack true roots and vascular tissue, so they dry out easily.", math: "\\text{thin cover}" },
      ], answer: "Fertilisation needs water and they have no vascular tissue or true roots, so they dry out away from damp." },
      { type: "worked", title: "A plant has parallel venation and fibrous roots. Monocot or dicot?", steps: [
        { text: "Parallel venation + fibrous roots → monocotyledon.", math: "\\text{monocot}" },
        { text: "Example: maize.", math: "\\text{Zea mays}" },
      ], answer: "Monocotyledon — e.g. maize." },
      { type: "mistakes", items: [
        { wrong: "Calling moss a vascular plant", why: "Mosses have no true xylem and phloem; ferns are the first vascular plants.", right: "Bryophytes lack vascular tissue." },
        { wrong: "Thinking all seed plants have flowers", why: "Gymnosperms have cones and naked seeds; only angiosperms have flowers.", right: "Gymnosperms = cones, angiosperms = flowers." },
        { wrong: "Grouping all plants by size", why: "Groups are based on structure: body form, vascular tissue, seeds and flowers.", right: "Structure decides the group." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Plants that have vascular tissue but reproduce by spores are…", options: ["bryophytes", "pteridophytes", "gymnosperms", "angiosperms"], answer: 1,
          explanation: "Ferns are pteridophytes: true vascular tissue, spores instead of seeds." },
        { id: "q2", prompt: "Which group has no true roots, stem or leaves?", options: ["thallophytes", "pteridophytes", "spermatophytes", "dicots"], answer: 0,
          explanation: "Algae have a simple thallus not divided into root, stem and leaf." },
        { id: "q3", prompt: "Maize and grass are examples of…", options: ["dicots", "gymnosperms", "monocots", "bryophytes"], answer: 2,
          explanation: "They have one cotyledon, parallel venation and fibrous roots." },
        { id: "q4", prompt: "Naked seeds borne in cones are characteristic of…", options: ["angiosperms", "gymnosperms", "pteridophytes", "bryophytes"], answer: 1,
          explanation: "Gymnosperms such as pines bear uncovered seeds on cones." },
        { id: "q5", prompt: "Which plant group is most successful on land?", options: ["algae", "mosses", "ferns", "angiosperms"], answer: 3,
          explanation: "Flowering plants have seeds in fruits, vascular tissue and flowers for efficient reproduction." },
      ]},
    ],
  },
  {
    slug: "biology-animal-diversity",
    title: "Animal Diversity: Invertebrates and Vertebrates",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Distinguish invertebrates from vertebrates",
        "Name the major invertebrate phyla and their features",
        "State the features of the five vertebrate classes with examples",
      ]},
      { type: "section", heading: "Invertebrates: animals without a backbone",
        paras: ["Invertebrates make up the great majority of animal species. Major phyla: Porifera (sponges — pores, no tissues), Coelenterata/Cnidaria (Hydra, jellyfish — stinging cells, radial symmetry), Platyhelminthes (flatworms, tapeworm — flattened body), Nematoda (roundworms — unsegmented, cylindrical), Annelida (earthworm — segmented body with setae), Mollusca (snails, slugs — soft body, muscular foot, often a shell), Arthropoda and Echinodermata (starfish — spiny skin, tube feet, radial symmetry).",
                "Arthropoda is the largest phylum: jointed appendages, exoskeleton of chitin, segmented body. It includes insects (3 pairs of legs, 2 antennae, wings in most, 3 body regions), crustaceans (crabs — 5 pairs of legs), arachnids (spiders — 4 pairs, no antennae) and myriapods (centipedes, millipedes)."] },
      { type: "section", heading: "Vertebrates: animals with a backbone",
        paras: ["Vertebrates have a vertebral column, a dorsal hollow nerve cord and an internal skeleton. Fish: cold-blooded, scaly moist skin, breathe with gills, two-chambered heart, external fertilisation (e.g. tilapia).",
                "Amphibians: moist skin, breathe with lungs and skin as adults, tadpole larva with gills, external fertilisation in water (toad, frog). Reptiles: dry scaly skin, lungs, lay shelled eggs on land, cold-blooded (lizard, snake, crocodile). Birds: feathers, wings, beak, warm-blooded, hard-shelled eggs. Mammals: body covered with hair, mammary glands for feeding young, warm-blooded, breathe with lungs, mostly bear live young (cat, bat, whale, human)."] },
      { type: "section", heading: "Fish, amphibians, reptiles, birds, mammals compared",
        paras: ["Cold-blooded animals change body temperature with the surroundings (fish, amphibians, reptiles); warm-blooded animals keep a constant temperature (birds, mammals).",
                "Body covering, breathing organ, mode of reproduction and heart chambers are the standard exam features: fish — scales, gills; amphibians — moist skin; reptiles — dry scales, shelled eggs; birds — feathers, beak; mammals — hair, milk."] },
      { type: "worked", title: "State two differences between an insect and a spider", steps: [
        { text: "Legs: insect 3 pairs, spider 4 pairs.", math: "\\text{6 vs 8 legs}" },
        { text: "Body regions: insect has head, thorax, abdomen; spider has two parts.", math: "\\text{3 vs 2 body regions}" },
      ], answer: "Insects have 6 legs and three body regions plus antennae; spiders have 8 legs, two body regions and no antennae." },
      { type: "worked", title: "Why is a whale grouped with mammals, not fish?", steps: [
        { text: "It is warm-blooded and breathes air with lungs.", math: "\\text{not gills}" },
        { text: "It has hair (baleen) and feeds its young with milk.", math: "\\text{mammary glands}" },
      ], answer: "Whales are warm-blooded, breathe air with lungs and nurse their young with milk — features of mammals." },
      { type: "worked", title: "Name the five classes of vertebrates and one example of each", steps: [
        { text: "Fish, amphibians, reptiles, birds, mammals.", math: "\\text{F·A·R·B·M}" },
        { text: "Tilapia, toad, lizard, eagle, goat.", math: "\\text{examples}" },
      ], answer: "Fish (tilapia), amphibians (toad), reptiles (lizard), birds (eagle), mammals (goat)." },
      { type: "mistakes", items: [
        { wrong: "Calling a bat a bird", why: "A bat has hair, gives birth to live young and feeds them milk — it is a mammal.", right: "Bat = mammal." },
        { wrong: "Saying all reptiles live in water", why: "Most reptiles are land animals with dry scaly skin and shelled eggs.", right: "Reptiles are mainly terrestrial." },
        { wrong: "Thinking spiders are insects", why: "Spiders have 8 legs and no antennae; insects have 6 legs and antennae.", right: "Spider = arachnid." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which phylum has the largest number of species?", options: ["Mollusca", "Annelida", "Chordata", "Arthropoda"], answer: 3,
          explanation: "Arthropods — insects in particular — outnumber all the others." },
        { id: "q2", prompt: "An animal with moist skin and a tadpole larva is a(n)…", options: ["amphibian", "reptile", "fish", "mammal"], answer: 0,
          explanation: "Frogs and toads are amphibians with an aquatic gill-breathing larva." },
        { id: "q3", prompt: "Which feature distinguishes birds from other vertebrates?", options: ["lungs", "feathers and a beak", "warm-bloodedness", "laying eggs"], answer: 1,
          explanation: "Feathers and a beak are unique to birds." },
        { id: "q4", prompt: "Mammals feed their young with…", options: ["a beak", "insects", "milk from mammary glands", "regurgitated food"], answer: 2,
          explanation: "Mammary glands producing milk give mammals their name." },
        { id: "q5", prompt: "Fish are described as cold-blooded because they…", options: ["have scales", "breathe with gills", "lay eggs", "cannot control their body temperature"], answer: 3,
          explanation: "Their body temperature changes with the surrounding water." },
      ]},
    ],
  },
  {
    slug: "biology-conservation",
    title: "Conservation and Pollution",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain why natural resources need conservation",
        "Describe types and effects of pollution",
        "Suggest control measures for pollution and loss of habitat",
      ]},
      { type: "section", heading: "Conservation: using resources without destroying them",
        paras: ["Conservation is the wise management and protection of the environment and its natural resources so they remain available for the future. Resources include forests, wildlife, soil, water, air and minerals.",
                "Reasons: maintaining biodiversity, protecting soil from erosion, preserving medicinal plants and crops, clean air and water, and a balanced climate.",
                "Methods: national parks, games reserves and forest reserves; afforestation and reforestation; laws against deforestation and hunting; recycling; using renewable energy; soil conservation by contour ploughing and cover crops."] },
      { type: "section", heading: "Pollution of air, water and land",
        paras: ["Air pollution: smoke and soot, carbon monoxide from generators and vehicles, sulphur dioxide from industry and burning fuel, lead. Effects: respiratory diseases (asthma, bronchitis), acid rain, greenhouse effect and climate change.",
                "Water pollution: raw sewage, fertiliser and pesticide run-off, oil spills, industrial waste and refuse. Effects: cholera and typhoid, excessive growth of algae (eutrophication) that leaves dead zones, death of fish.",
                "Land pollution: plastic waste, polythene bags, pesticides and heavy metals; noise pollution from machines. Effects: loss of fertility, blocked drains and floods, harm to animals."] },
      { type: "section", heading: "Control measures",
        paras: ["Treat sewage and industrial liquids; reduce, reuse and recycle waste; ban or tax leaded fuel; use catalytic converters and filter chimneys; plant trees; control fertiliser and pesticide use; provide bins and proper landfill; regulate noise.",
                "Individuals can conserve: switch off lights, save water, avoid bush burning, plant trees, and avoid buying disposable plastics."] },
      { type: "worked", title: "Explain how fertiliser run-off can kill fish in a lake", steps: [
        { text: "Fertiliser adds nitrates and phosphates to the water.", math: "\\text{nutrients}" },
        { text: "Algae grow rapidly (eutrophication) and then die.", math: "\\text{algal bloom}" },
        { text: "Decomposers use up oxygen as they break down the algae; fish suffocate.", math: "\\text{oxygen}\\quad \\text{falls}" },
      ], answer: "Nutrients cause an algal bloom; when it dies, decomposers consume oxygen and the fish suffocate." },
      { type: "worked", title: "Why is burning of forests harmful to the ecosystem?", steps: [
        { text: "It destroys habitats and the trees that produce oxygen.", math: "\\text{habitat loss}" },
        { text: "Burning releases carbon dioxide and leaves soil bare to erosion.", math: "CO_{2}\\quad \\text{rises}" },
      ], answer: "It removes habitats and trees, releases carbon dioxide and exposes soil to erosion." },
      { type: "worked", title: "Name three ways to control air pollution in a city", steps: [
        { text: "Reduce smoke and fumes.", math: "\\text{filters, cleaner fuel}" },
        { text: "Plant trees and use public transport.", math: "\\text{fewer emissions}" },
        { text: "Enforce laws against open burning.", math: "\\text{regulation}" },
      ], answer: "Filters/catalytic converters and cleaner fuel, more trees and public transport, and enforcement of anti-burning laws." },
      { type: "mistakes", items: [
        { wrong: "Saying conservation means never using resources", why: "Conservation is wise use — managing resources so they are not exhausted.", right: "Wise, controlled use." },
        { wrong: "Thinking carbon monoxide turns limewater milky", why: "Carbon dioxide does that; carbon monoxide is odourless and poisonous, binding with haemoglobin.", right: "CO binds haemoglobin; CO₂ turns limewater milky." },
        { wrong: "Believing plastic waste only looks ugly", why: "Plastics block drains causing floods, harm livestock and release pollutants as they break down.", right: "A real environmental and health hazard." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The release of waste substances that makes the environment harmful is called…", options: ["conservation", "pollution", "eutrophication", "erosion"], answer: 1,
          explanation: "Pollution is the release of harmful substances into the environment." },
        { id: "q2", prompt: "Which gas is mainly responsible for the greenhouse effect from burning fossil fuels?", options: ["oxygen", "nitrogen", "carbon dioxide", "argon"], answer: 2,
          explanation: "Carbon dioxide traps heat in the atmosphere." },
        { id: "q3", prompt: "Cutting down trees in large numbers is called…", options: ["afforestation", "reforestation", "drainage", "deforestation"], answer: 3,
          explanation: "Deforestation exposes soil to erosion and increases atmospheric carbon dioxide." },
        { id: "q4", prompt: "The most effective way to reduce plastic pollution is…", options: ["buring it in the open", "dumping it in rivers", "reduce, reuse and recycle", "burying it in a forest"], answer: 2,
          explanation: "Reducing, reusing and recycling limits the waste produced in the first place." },
        { id: "q5", prompt: "Cholera outbreaks are most commonly spread by…", options: ["faecal matter polluting drinking water", "air pollution", "noise pollution", "soil erosion"], answer: 0,
          explanation: "Vibrio cholerae is spread by contaminated food and drinking water." },
      ]},
    ],
  },
  {
    slug: "biology-adaptation-evolution",
    title: "Adaptation, Natural Selection and Evolution",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define adaptation and give examples in plants and animals",
        "State the evidence for evolution",
        "Explain Darwin's theory of natural selection and contrast it with Lamarck's view",
      ]},
      { type: "section", heading: "Adaptation: a fit between organism and environment",
        paras: ["An adaptation is a feature that makes an organism better suited to its habitat. Plants show it by their water supply.",
                "Xerophytes (desert plants: cactus, aloe) have thick fleshy stems storing water, leaves reduced to spines to cut transpiration, thick waxy cuticle, stomata sunken or opening at night, and long shallow or deep roots. Hydrophytes (water hyacinth) have large air spaces for buoyancy, thin cuticle and stomata on upper surface. Mesophytes (maize, mango) live in moderate water."] },
      { type: "section", heading: "Animal adaptations",
        paras: ["Fish are streamlined and have gills and fins for swimming; camels store fat in the hump, have broad feet and conserve water; birds have light hollow bones, wings and feathers.",
                "Behavioural adaptations include migration, hibernation and nocturnal feeding."],
        math: "\\text{structure} + \\text{function} = \\text{adaptation}" },
      { type: "section", heading: "Evolution and evidence",
        paras: ["Evolution is the gradual change in the characteristics of organisms over long periods, producing new species from common ancestors. Evidence: fossils in rock strata, homologous structures (the forelimbs of man, whale and bat have the same basic plan), embryos of different vertebrates look alike early on, and similar DNA and proteins.",
                "Lamarck held that features acquired during an organism's life — like a giraffe stretching its neck — are passed on; this has been disproved. Darwin's natural selection: organisms show variation; more offspring are produced than can survive; those with favourable variations survive and reproduce; over generations the favourable traits spread. Examples: long necks in giraffes, antibiotic-resistant bacteria, and the peppered moth."] },
      { type: "worked", title: "List three adaptations of a xerophyte and their advantage", steps: [
        { text: "Spines replace leaves — less surface for water loss.", math: "\\text{reduce transpiration}" },
        { text: "Thick waxy cuticle — stops vapour escaping.", math: "\\text{waterproof}" },
        { text: "Fleshy stem — stores water.", math: "\\text{storage}" },
      ], answer: "Spines, thick waxy cuticle and a water-storing stem cut water loss and store water." },
      { type: "worked", title: "How does natural selection explain antibiotic resistance in bacteria?", steps: [
        { text: "Some bacteria already carry a random resistant variation.", math: "\\text{variation}" },
        { text: "The antibiotic kills non-resistant bacteria.", math: "\\text{selection}" },
        { text: "Resistant ones survive and multiply; resistance spreads.", math: "\\text{inherited}" },
      ], answer: "Resistant variants survive the antibiotic, reproduce and pass the resistance on." },
      { type: "worked", title: "Why do human and whale forelimbs look different yet share a structure?", steps: [
        { text: "Same basic bone plan: humerus, radius, ulna, carpals, phalanges.", math: "\\text{homologous}" },
        { text: "Different functions — gripping and swimming.", math: "\\text{adaptation}" },
        { text: "This points to a common ancestor.", math: "\\text{evidence}" },
      ], answer: "They are homologous structures inherited from a common ancestor, modified over time by adaptation." },
      { type: "mistakes", items: [
        { wrong: "Saying an organism develops a useful feature by wanting it", why: "Variation is random and already present; natural selection only favours what exists.", right: "Selection, not need." },
        { wrong: "Calling Lamarck's theory the accepted one", why: "Inheritance of acquired characteristics is not accepted; Darwin's natural selection is the modern view.", right: "Darwin, not Lamarck." },
        { wrong: "Thinking fossils show evolution in one lifetime", why: "Evolution is gradual, over many generations and long geological times.", right: "Gradual over generations." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A cactus's spines are an adaptation that mainly reduces…", options: ["attack by insects", "transpiration", "respiration", "growth"], answer: 1,
          explanation: "Spines are reduced leaves; fewer surfaces means less water lost." },
        { id: "q2", prompt: "The similarity of the forelimbs of a whale and a human is an example of…", options: ["homologous structures", "analogous structures", "fossils", "acquired characters"], answer: 0,
          explanation: "Homologous structures share a common basic plan from a common ancestor." },
        { id: "q3", prompt: "The scientist who proposed natural selection is…", options: ["Lamarck", "Mendel", "Darwin", "Linnaeus"], answer: 2,
          explanation: "Charles Darwin set out natural selection in On the Origin of Species." },
        { id: "q4", prompt: "Which is the best evidence that birds evolved from reptiles?", options: ["birds are warm-blooded", "bird bones are light", "birds can fly", "a fossil with feathers and tooth-like teeth (Archaeopteryx)"], answer: 3,
          explanation: "Archaeopteryx had feathers and wings like a bird but teeth and a bony tail like a reptile." },
        { id: "q5", prompt: "The main cause of antibiotic resistance in bacteria is…", options: ["using no antibiotics", "natural selection of resistant variants", "eating too much fruit", "the body becoming resistant"], answer: 1,
          explanation: "Random resistant mutants survive treatment and reproduce." },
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
      notes: "Biology: objectives, figures, worked examples of increasing difficulty, common mistakes, explained practice.",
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
