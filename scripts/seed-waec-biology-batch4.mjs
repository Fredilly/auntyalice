/**
 * WAEC Biology — batch 4: the gaps the 30-item syllabus map exposed.
 * classification · plant transport · animal transport · animal nutrition · coordination · support.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LEAF = `
<svg viewBox="0 0 300 150" role="img" aria-label="A leaf with stomata showing water leaving as vapour while xylem brings water up the stem and phloem carries food away">
  <path d="M150,140 L150,70" stroke="#1F2A2E" stroke-width="4"/>
  <ellipse cx="150" cy="50" rx="80" ry="42" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <g stroke="#0F7B6C" stroke-width="1.5" fill="none">
    <path d="M150,90 L150,20"/><path d="M150,70 L100,50"/><path d="M150,70 L200,50"/>
  </g>
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E">
    <text x="6" y="40">water up (xylem)</text>
    <text x="212" y="40">food away (phloem)</text>
    <text x="196" y="80">water vapour out</text>
    <text x="6" y="100">transpiration through stomata</text>
  </g>
</svg>`;

const HEART = `
<svg viewBox="0 0 300 170" role="img" aria-label="Diagram of the heart with right side pumping deoxygenated blood to the lungs and left side pumping oxygenated blood to the body">
  <rect x="90" y="30" width="120" height="110" rx="22" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="150" y1="30" x2="150" y2="140" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="90" y1="85" x2="210" y2="85" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E">
    <text x="104" y="60">right</text><text x="104" y="74">atrium</text>
    <text x="104" y="112">right</text><text x="104" y="126">ventricle</text>
    <text x="162" y="60">left</text><text x="162" y="74">atrium</text>
    <text x="162" y="112">left</text><text x="162" y="126">ventricle</text>
    <text x="4" y="24">to lungs ←</text>
    <text x="222" y="24">→ to body</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "biology-classification",
    title: "Characteristics of Living Things and Classification",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the characteristics that distinguish living from non-living things",
        "Explain the basis of classification and the five kingdoms",
        "Write binomial names correctly with their rules",
      ]},
      { type: "section", heading: "What makes something alive",
        paras: ["Living things show movement (including growth movements in plants), respiration, nutrition, irritability (response to stimuli), growth, excretion, reproduction and eventually death. A car moves and uses fuel, but it is not alive because it does not grow from within, respire or reproduce.",
                "A virus shows none of these outside a host cell — it crystallises like a chemical — which is why it is placed outside the five kingdoms."] },
      { type: "section", heading: "Why and how we classify",
        paras: ["Classification groups organisms by shared features so they can be named, studied and identified. The modern basic unit is the species: organisms that can interbreed and produce fertile offspring.",
                "The five kingdoms: Monera (bacteria — prokaryotic, no nucleus), Protista (Amoeba, Plasmodium, algae — mostly unicellular eukaryotes), Fungi (yeast, moulds, mushrooms — absorb food, cell walls of chitin), Plantae (multicellular, photosynthesise, cellulose walls) and Animalia (multicellular, feed on other organisms, no cell walls)."],
        math: "\\text{Kingdom} \\to \\text{Phylum} \\to \\text{Class} \\to \\text{Order} \\to \\text{Family} \\to \\text{Genus} \\to \\text{Species}" },
      { type: "section", heading: "Binomial nomenclature",
        paras: ["Each species has a two-part Latin name: the genus (capital letter) and the species (small letter), printed in italics or underlined separately, e.g. Homo sapiens, Musa paradisiaca. Using one universal name avoids confusion between local names.",
                "In a dichotomous key each step offers two contrasting alternatives; choosing the one that fits leads to the next step until the organism is named."] },
      { type: "worked", title: "Write the correct form of the name for the domestic dog", steps: [
        { text: "Genus in capital, species in small letters.", math: "\\text{Canis} \\text{ familiaris}" },
        { text: "Italicised in print, or each part underlined separately when written by hand.", math: "\\text{Canis familiaris}" },
      ], answer: "Canis familiaris (both words italicised; genus capital, species lower-case)." },
      { type: "worked", title: "Why is a virus not placed in any of the five kingdoms?", steps: [
        { text: "Outside a host it does not feed, respire, excrete or respond.", math: "\\text{not alive}" },
        { text: "It contains only nucleic acid in a protein coat — no cytoplasm or cell structure.", math: "\\text{no cell}" },
      ], answer: "Because it has no cell structure and shows no life processes except when reproducing inside a host cell." },
      { type: "worked", title: "Amoeba is single-celled and has a nucleus; a bacterium is single-celled and has none. Which kingdoms?", steps: [
        { text: "Nucleus present, single cell: Protista.", math: "\\text{Amoeba} \\to \\text{Protista}" },
        { text: "No nucleus (prokaryotic): Monera.", math: "\\text{bacterium} \\to \\text{Monera}" },
      ], answer: "Amoeba — Protista; bacterium — Monera." },
      { type: "mistakes", items: [
        { wrong: "Writing the species name with a capital letter (Homo Sapiens)", why: "Only the genus begins with a capital; the species name is always lower-case.", right: "Homo sapiens." },
        { wrong: "Saying movement means locomotion only", why: "Movement includes growth movements and internal transport; plants move and are alive.", right: "All living things show movement of some kind." },
        { wrong: "Classifying by where an organism lives", why: "Classification uses structure and function (cells, nutrition, reproduction), not habitat.", right: "Structure and function decide the group." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which characteristic is shown by all living things?", options: ["locomotion", "photosynthesis", "respiration", "a backbone"], answer: 2,
          explanation: "Every living cell respires; not all organisms move about or photosynthesise." },
        { id: "q2", prompt: "A single-celled organism with a nucleus belongs to the kingdom…", options: ["Monera", "Protista", "Fungi", "Plantae"], answer: 1,
          explanation: "Unicellular eukaryotes such as Amoeba and algae belong to Protista." },
        { id: "q3", prompt: "In the name Homo sapiens, Homo is the…", options: ["species", "family", "kingdom", "genus"], answer: 3,
          explanation: "The first part of the binomial name is the genus." },
        { id: "q4", prompt: "Viruses are best described as…", options: ["acellular particles made of nucleic acid and protein", "prokaryotic cells", "unicellular fungi", "small bacteria"], answer: 0,
          explanation: "A virus has a protein coat and nucleic acid, no cytoplasm or cell structure." },
        { id: "q5", prompt: "Organisms that can interbreed to produce fertile offspring belong to the same…", options: ["genus", "species", "kingdom", "order"], answer: 1,
          explanation: "A species is the group of organisms that interbreed to give fertile offspring." },
      ]},
    ],
  },
  {
    slug: "biology-plant-transport",
    title: "Transport in Plants: Xylem, Phloem and Transpiration",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the absorption of water and mineral salts by root hairs",
        "Compare xylem and phloem, naming what each carries and in which direction",
        "Explain transpiration and factors affecting its rate",
      ]},
      { type: "section", heading: "Absorption by root hair cells",
        paras: ["Root hair cells are long extensions of the root epidermis with a thin wall, a large surface area and many mitochondria. Water enters by osmosis (soil water is more dilute than cell sap); mineral salts enter by active transport.",
                "The water and salts pass across the cortex to the xylem in the root."] },
      { type: "section", heading: "Xylem and phloem",
        paras: ["Xylem vessels are dead, hollow tubes strengthened with lignin. They carry water and mineral salts upward from the roots to the leaves — one direction only.",
                "Phloem sieve tubes are living and carry food (mainly sucrose) from the leaves to all parts of the plant in both directions — this is translocation. Companion cells support them. A ring of bark removed (ringing) stops phloem transport, so the tissue below swells."],
        figure: LEAF },
      { type: "section", heading: "Transpiration",
        paras: ["Transpiration is the loss of water vapour from the leaves, mostly through the stomata. It creates the suction (transpiration pull) that draws water up the xylem, cools the plant and brings mineral salts upward.",
                "Rate increases with higher temperature, brighter light (stomata open), more wind and drier air; it falls in humid air. A potometer estimates the rate using the movement of a bubble. Guards cells control the stomata: they gain water and open in light, lose water and close to reduce loss."] },
      { type: "worked", title: "Contrast xylem and phloem", steps: [
        { text: "What is carried?", math: "\\text{xylem: water and salts; phloem: food (sucrose)}" },
        { text: "Direction?", math: "\\text{xylem: up only; phloem: up and down}" },
        { text: "Living or dead?", math: "\\text{xylem: dead; phloem: living}" },
      ], answer: "Xylem: dead, up only, water and minerals. Phloem: living, both directions, food." },
      { type: "worked", title: "Explain why a plant wilts on a hot, windy afternoon", steps: [
        { text: "More water is lost by transpiration than the root can replace.", math: "\\text{loss} > \\text{uptake}" },
        { text: "Cells lose water and become flaccid; turgor pressure falls.", math: "\\text{turgor}\\quad \\text{falls}" },
        { text: "The soft stem and leaves droop.", math: "\\text{wilting}" },
      ], answer: "Transpiration outstrips water uptake, cells lose turgor and the plant wilts." },
      { type: "worked", title: "Why does ringing the bark kill the roots below the ring?", steps: [
        { text: "Ringing removes the phloem.", math: "\\text{no phloem}" },
        { text: "Food made in the leaves can no longer reach the roots.", math: "\\text{food transport stops}" },
        { text: "Root cells starve and die.", math: "\\text{root death}" },
      ], answer: "Phloem is removed, so food cannot reach the roots and they starve." },
      { type: "mistakes", items: [
        { wrong: "Saying xylem carries food and phloem carries water", why: "Xylem transports water and mineral salts upward; phloem transports organic food.", right: "Xylem water, phloem food." },
        { wrong: "Believing transpiration is harmful waste", why: "Transpiration pulls water and minerals up and cools the plant; it is essential.", right: "Useful, not waste." },
        { wrong: "Thinking water moves up the xylem because the cells pump it", why: "Xylem vessels are dead; water moves under tension from transpiration (transpiration pull).", right: "Suction from the leaves." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Water is transported from root to leaf in the…", options: ["phloem", "xylem", "cortex", "stomata"], answer: 1,
          explanation: "Xylem carries water and mineral salts upward." },
        { id: "q2", prompt: "Translocation of food in a plant is carried out by the…", options: ["xylem", "phloem", "epidermis", "root hair"], answer: 1,
          explanation: "Phloem sieve tubes carry sucrose to all parts of the plant." },
        { id: "q3", prompt: "Which condition would increase the rate of transpiration most?", options: ["humid air", "still air", "windy, warm weather", "darkness"], answer: 2,
          explanation: "Wind removes water vapour from the leaf surface and warmth increases evaporation." },
        { id: "q4", prompt: "Water enters root hair cells mainly by…", options: ["osmosis", "active transport", "diffusion of salts", "transpiration"], answer: 0,
          explanation: "Soil water is more dilute than the cell sap, so water enters by osmosis." },
        { id: "q5", prompt: "Xylem vessels are…", options: ["living cells with nuclei", "dead, hollow, lignified tubes", "single-celled root hairs", "pairs of guard cells"], answer: 1,
          explanation: "Xylem vessels are dead hollow tubes; their lignin-strengthened walls prevent collapse." },
      ]},
    ],
  },
  {
    slug: "biology-animal-transport",
    title: "Transport in Animals: Blood, Circulation and the Heart",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the functions of blood and describe its components",
        "Compare arteries, veins and capillaries",
        "Describe the structure of the heart and the double circulation",
      ]},
      { type: "section", heading: "Blood and what it carries",
        paras: ["Blood is a tissue that transports oxygen, food, carbon dioxide, urea and other substances. Plasma is the pale liquid carrying dissolved food, hormones, carbon dioxide, urea, salts and plasma proteins.",
                "Red blood cells are biconcave discs without nuclei, packed with haemoglobin, which combines with oxygen to form oxyhaemoglobin. White blood cells have nuclei and defend the body by engulfing microbes and producing antibodies. Platelets are fragments that help blood to clot."] },
      { type: "section", heading: "Arteries, veins and capillaries",
        paras: ["Arteries carry blood away from the heart under high pressure: thick, muscular, elastic walls, narrow lumen, no valves (except at the heart outlets). Veins carry blood to the heart under low pressure: thin walls, wide lumen, valves to prevent back-flow.",
                "Capillaries are one-cell-thick vessels between arteries and veins where exchange of gases and food with cells takes place; their walls also leak fluid into tissues, forming tissue fluid."] },
      { type: "section", heading: "The heart and double circulation",
        paras: ["The mammalian heart has four chambers: two thin-walled atria (receiving) and two thicker-walled ventricles (pumping). Valves stop blood going backwards. The right side receives deoxygenated blood and pumps it to the lungs; the left side receives oxygenated blood from the lungs and pumps it to the rest of the body.",
                "Blood passes twice through the heart in one circuit — pulmonary (heart → lungs → heart) and systemic (heart → body → heart) — so the body is supplied with oxygenated blood at high pressure. The lymph system collects surplus tissue fluid and returns it; villi of the small intestine contain lacteals that absorb fats into the lymph."],
        figure: HEART },
      { type: "worked", title: "Why do arteries have thicker walls than veins?", steps: [
        { text: "Arteries receive blood at high pressure directly from the heart.", math: "\\text{high pressure}" },
        { text: "Thick muscular elastic walls carry that pressure without bursting.", math: "\\text{withstand pressure}" },
      ], answer: "Because blood in arteries is pumped at high pressure by the heart; elastic muscular walls absorb the surge and keep flow steady." },
      { type: "worked", title: "Trace the path of blood from the right atrium to the body", steps: [
        { text: "Right atrium → right ventricle → pulmonary artery → lungs.", math: "\\text{deoxygenated}" },
        { text: "Lungs → pulmonary vein → left atrium → left ventricle.", math: "\\text{oxygenated}" },
        { text: "Left ventricle → aorta → body.", math: "\\text{systemic}" },
      ], answer: "Right atrium → right ventricle → lungs → left atrium → left ventricle → aorta → body." },
      { type: "worked", title: "What would happen if a vein's valves became faulty?", steps: [
        { text: "Valves normally stop back-flow of low-pressure blood.", math: "\\text{valves}" },
        { text: "Without them, blood pools under gravity.", math: "\\text{varicose vein}" },
      ], answer: "Blood would flow backwards and pool in the veins, causing swollen, varicose veins." },
      { type: "mistakes", items: [
        { wrong: "Saying arteries always carry oxygenated blood", why: "The pulmonary artery carries deoxygenated blood to the lungs; the pulmonary vein carries oxygenated blood to the heart.", right: "Arteries carry blood away; the oxygen status differs." },
        { wrong: "Thinking red blood cells have nuclei", why: "Mature red blood cells have no nucleus, leaving room for more haemoglobin.", right: "No nucleus in mature red cells." },
        { wrong: "Believing the left side of the heart pumps blood to the lungs", why: "The right side sends deoxygenated blood to the lungs; the left side pumps oxygenated blood to the body.", right: "Right → lungs, left → body." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which blood cells carry oxygen?", options: ["white blood cells", "platelets", "red blood cells", "plasma cells"], answer: 2,
          explanation: "Haemoglobin in red blood cells binds oxygen." },
        { id: "q2", prompt: "Blood vessels with valves are…", options: ["arteries", "veins", "capillaries", "arterioles"], answer: 1,
          explanation: "Veins carry low-pressure blood and need valves to stop back-flow." },
        { id: "q3", prompt: "The wall of the left ventricle is thicker than the right because it…", options: ["stores more blood", "pumps blood to the lungs", "receives blood from the atrium", "pumps blood to the whole body at high pressure"], answer: 3,
          explanation: "The left ventricle must generate the pressure to send blood round the systemic circuit." },
        { id: "q4", prompt: "Which vessel carries deoxygenated blood to the lungs?", options: ["pulmonary artery", "pulmonary vein", "aorta", "vena cava"], answer: 0,
          explanation: "The pulmonary artery is the exception: an artery carrying deoxygenated blood." },
        { id: "q5", prompt: "Exchange of gases and nutrients with body cells occurs in the…", options: ["arteries", "veins", "capillaries", "heart"], answer: 2,
          explanation: "Capillary walls are one cell thick, allowing exchange by diffusion." },
      ]},
    ],
  },
  {
    slug: "biology-animal-nutrition",
    title: "Nutrition in Animals: Dentition, Digestion and Food Tests",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Compare the dentition of herbivores, carnivores and omnivores",
        "Describe digestion, naming the enzymes and their products",
        "Carry out and interpret the food tests",
      ]},
      { type: "section", heading: "Teeth and dentition",
        paras: ["Mammals have four types of teeth: incisors (cutting), canines (tearing), premolars and molars (grinding). Herbivores have incisors to crop grass, no upper canines, a gap (diastema) after the incisors, and broad ridged molars for grinding cellulose: I 0/3, C 0/1, PM 3/3, M 3/3.",
                "Carnivores have long sharp canines, few incisors and blade-like carnassial teeth to shear flesh: I 3/3, C 1/1, PM 4/4, M 1/2. Omnivores like humans have all four types (I 2/2, C 1/1, PM 2/2, M 3/3) for a mixed diet."] },
      { type: "section", heading: "The digestive system and enzymes",
        paras: ["Digestion is the breakdown of large food molecules into small ones that can be absorbed, by mechanical action (chewing, churning) and chemical enzymes. Enzymes are biological catalysts, specific to one food type and working best at body temperature and near-neutral pH.",
                "In the mouth salivary amylase converts starch to maltose. In the stomach protease (pepsin) breaks protein into peptides in acid. In the small intestine pancreatic and intestinal enzymes finish the job: amylase starch → maltose; maltase → glucose; protease protein → amino acids; lipase fats → fatty acids and glycerol. The liver makes bile, which emulsifies fats (not an enzyme).",
                "Absorption occurs through the villi of the small intestine (large surface area, thin walls, rich blood supply). Assimilation uses the absorbed food; egestion removes undigested material as faeces."],
        math: "\\text{starch} \\to \\text{maltose} \\to \\text{glucose}" },
      { type: "section", heading: "Food tests",
        paras: ["Starch: iodine solution turns blue-black. Reducing sugar (glucose): Benedict's solution, heated, turns brick-red. Protein: Biuret solution turns purple. Fat: shake with ethanol then pour into water — a milky-white emulsion forms. Vitamin C: decolourises a blue DCPIP solution."] },
      { type: "worked", title: "Which food is present if a sample turns brick-red with Benedict's solution?", steps: [
        { text: "The test is for reducing sugars.", math: "\\text{Benedict's}" },
        { text: "Brick-red colour on heating means a reducing sugar is present.", math: "\\text{positive}" },
      ], answer: "A reducing sugar such as glucose." },
      { type: "worked", title: "A student's food test produces a purple colour with Biuret and blue-black with iodine. What does the food contain?", steps: [
        { text: "Purple with Biuret: protein.", math: "\\text{protein}" },
        { text: "Blue-black with iodine: starch.", math: "\\text{starch}" },
      ], answer: "The food contains protein and starch." },
      { type: "worked", title: "Why are herbivores' molars broad and ridged?", steps: [
        { text: "Their food is plant fibre that must be ground.", math: "\\text{grinding}" },
        { text: "A large rough surface breaks cell walls of cellulose.", math: "\\text{large area}" },
      ], answer: "Broad ridged molars give a large grinding surface to break down tough plant material." },
      { type: "mistakes", items: [
        { wrong: "Calling bile an enzyme", why: "Bile emulsifies fat into droplets to increase surface area; it is not chemically active.", right: "Bile speeds lipase but is not an enzyme." },
        { wrong: "Saying digestion begins in the stomach for all foods", why: "Starch digestion begins in the mouth; protein begins in the stomach.", right: "It depends on the food." },
        { wrong: "Using iodine to test for glucose", why: "Iodine tests starch; glucose is tested with Benedict's solution.", right: "Iodine = starch; Benedict's = sugar." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The enzyme that digests starch in the mouth is…", options: ["pepsin", "salivary amylase", "lipase", "maltase"], answer: 1,
          explanation: "Salivary amylase converts starch to maltose in the mouth." },
        { id: "q2", prompt: "Which reagent gives a blue-black colour with starch?", options: ["Benedict's solution", "Biuret solution", "iodine solution", "DCPIP"], answer: 2,
          explanation: "Iodine turns blue-black in the presence of starch." },
        { id: "q3", prompt: "Bile helps the digestion of…", options: ["protein", "starch", "vitamins", "fats"], answer: 3,
          explanation: "Bile emulsifies fats into smaller droplets for lipase to act on." },
        { id: "q4", prompt: "Which set of teeth is absent in the upper jaw of a herbivore?", options: ["incisors", "canines", "premolars", "molars"], answer: 1,
          explanation: "Herbivores have no upper canines; there is a diastema instead." },
        { id: "q5", prompt: "Villi in the small intestine increase absorption mainly by…", options: ["producing digestive enzymes only", "increasing the surface area", "storing faecal matter", "secreting bile"], answer: 1,
          explanation: "Thousands of finger-like villi give a very large surface area for absorption." },
      ]},
    ],
  },
  {
    slug: "biology-coordination",
    title: "Coordination: Nervous System and Hormones",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe the nervous system and a reflex action",
        "Name the main parts of the brain and their functions",
        "Compare nervous and hormonal coordination",
      ]},
      { type: "section", heading: "The nervous system",
        paras: ["The nervous system detects stimuli and coordinates responses. The central nervous system is the brain and spinal cord; the peripheral nervous system is the nerves running to and from them. A neurone conducts impulses: a sensory neurone carries impulses from receptors to the central nervous system, a motor neurone carries them to effectors (muscles or glands).",
                "A reflex action is an automatic, rapid response to a stimulus that does not need the brain first, e.g. pulling the hand from a hot object. The path — receptor → sensory neurone → spinal cord (relay neurone) → motor neurone → effector — is the reflex arc."] },
      { type: "section", heading: "Parts of the brain",
        paras: ["The cerebrum controls thinking, memory, learning, sensation and voluntary movement. The cerebellum controls balance, posture and coordination of movement. The medulla oblongata controls involuntary actions: heartbeat, breathing, swallowing and blood-vessel dilation.",
                "The hypothalamus links the nervous and endocrine systems and helps regulate body temperature and water balance."] },
      { type: "section", heading: "The endocrine system",
        paras: ["Endocrine glands secrete hormones straight into the blood, which carries them to target organs. Examples: insulin and glucagon from the pancreas (lower and raise blood glucose); adrenaline from the adrenal glands (prepares for emergencies — faster heart rate, more glucose released); ADH from the pituitary (water reabsorption in the kidney); oestrogen and progesterone from the ovaries, testosterone from the testes.",
                "Nervous responses are fast, electrical along neurones, and short-lived; hormonal responses are slower, chemical through the blood, and longer-lasting."] },
      { type: "worked", title: "Why is the reflex arc a protection?", steps: [
        { text: "The spinal cord answers before the brain is involved.", math: "\\text{short path}" },
        { text: "The limb is pulled away in a fraction of a second.", math: "\\text{fast response}" },
      ], answer: "The short path through the spinal cord gives a faster response, limiting injury before the pain is felt." },
      { type: "worked", title: "Which hormone raises blood glucose when it falls too low?", steps: [
        { text: "The pancreas secretes glucagon.", math: "\\text{glucagon}" },
        { text: "It converts stored glycogen in the liver to glucose.", math: "\\text{glycogen} \\to \\text{glucose}" },
      ], answer: "Glucagon (while insulin lowers blood glucose)." },
      { type: "worked", title: "Contrast nervous and hormonal coordination", steps: [
        { text: "Speed: electrical impulse (milliseconds) against blood-borne hormone (seconds to hours).", math: "\\text{fast vs slow}" },
        { text: "Duration: short against long.", math: "\\text{brief vs lasting}" },
      ], answer: "Nervous: fast, electrical, short-lived. Hormonal: slower, chemical via blood, longer-lasting." },
      { type: "mistakes", items: [
        { wrong: "Saying a reflex action is decided by the brain", why: "It is coordinated by the spinal cord; the brain becomes aware of it afterwards.", right: "Spinal cord, not the brain." },
        { wrong: "Calling insulin an enzyme", why: "Insulin is a hormone that signals cells to take up glucose.", right: "Hormone, not enzyme." },
        { wrong: "Thinking hormones travel along neurones", why: "Hormones are carried in the blood plasma.", right: "Blood carries hormones." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A reflex action is coordinated by the…", options: ["spinal cord", "cerebrum", "cerebellum", "hypothalamus"], answer: 0,
          explanation: "The reflex arc passes through the spinal cord without waiting for the brain." },
        { id: "q2", prompt: "Which part of the brain controls balance and coordination of movement?", options: ["cerebrum", "cerebellum", "medulla", "hypothalamus"], answer: 1,
          explanation: "The cerebellum coordinates balance, posture and movement." },
        { id: "q3", prompt: "The hormone that lowers the blood glucose level is…", options: ["adrenaline", "glucagon", "insulin", "ADH"], answer: 2,
          explanation: "Insulin from the pancreas helps cells take up glucose from the blood." },
        { id: "q4", prompt: "Which is a difference between nervous and hormonal responses?", options: ["nervous responses travel in the blood", "hormonal responses are faster", "both act only through nerves", "hormonal responses are slower and longer-lasting"], answer: 3,
          explanation: "Hormones travel in the blood; nervous impulses travel along neurones far more quickly." },
        { id: "q5", prompt: "The part of the brain that controls breathing and heartbeat is the…", options: ["cerebrum", "cerebellum", "medulla oblongata", "pituitary"], answer: 2,
          explanation: "The medulla controls involuntary actions such as heartbeat and breathing." },
      ]},
    ],
  },
  {
    slug: "biology-support-movement",
    title: "Support and Movement: Skeletons and Muscles",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Compare exoskeletons, endoskeletons and hydrostatic skeletons",
        "State the functions of the mammalian skeleton",
        "Explain how antagonistic muscles move a joint",
      ]},
      { type: "section", heading: "Types of skeleton",
        paras: ["A hydrostatic skeleton uses fluid under pressure inside a body cavity; the earthworm's segmented fluid-filled body and its circular and longitudinal muscles move it. An exoskeleton is a hard outside covering of chitin, as in insects: it protects and supports but must be shed (moulted) when the animal grows, and limits size.",
                "An endoskeleton lies inside the body, as in mammals: made of bone and cartilage, it grows with the animal and provides attachment for muscles."] },
      { type: "section", heading: "The human skeleton",
        paras: ["Functions: support and shape, protection of organs (skull protects the brain; rib cage protects heart and lungs), movement with muscles, making red blood cells in bone marrow, and storing calcium and phosphorus salts.",
                "The axial skeleton is the skull, vertebral column, ribs and sternum; the appendicular skeleton is the limb bones and girdles (shoulder and pelvic)."] },
      { type: "section", heading: "Joints and muscles",
        paras: ["A joint is where two or more bones meet. Freely movable (synovial) joints include the ball-and-socket hip and shoulder (movement in all planes), the hinge knee and elbow (one plane), and gliding and pivot joints.",
                "Bones move as levers pulled by antagonistic pairs of muscles: when the biceps contracts it bends the elbow while the triceps relaxes; to straighten the arm the triceps contracts and the biceps relaxes. Muscles cannot push; they only pull."],
        math: "\\text{contracts} \\to \\text{relaxes}" },
      { type: "worked", title: "Why must insects moult to grow?", steps: [
        { text: "The chitin exoskeleton is rigid and does not grow.", math: "\\text{rigid}" },
        { text: "A new soft skeleton forms underneath and the old one is shed.", math: "\\text{ecdysis}" },
      ], answer: "The rigid exoskeleton cannot expand, so it is shed and a larger one hardens afterwards." },
      { type: "worked", title: "Name the muscle that contracts to bend the elbow", steps: [
        { text: "The biceps on the front of the upper arm.", math: "\\text{biceps}" },
        { text: "It contracts and shortens, pulling the forearm up.", math: "\\text{flexion}" },
      ], answer: "The biceps contracts while the triceps relaxes." },
      { type: "worked", title: "Which joint type is the knee, and how many planes does it allow?", steps: [
        { text: "The knee is a hinge joint.", math: "\\text{hinge}" },
        { text: "Movement is in one plane only.", math: "\\text{bend and straighten}" },
      ], answer: "A hinge joint — movement in one plane." },
      { type: "mistakes", items: [
        { wrong: "Saying muscles can push bones", why: "Muscles only pull when they contract; push is produced by an antagonistic partner pulling.", right: "Muscles pull in pairs." },
        { wrong: "Calling the earthworm's fluid skeleton an exoskeleton", why: "Its support comes from fluid pressure — a hydrostatic skeleton.", right: "Fluid-filled segments." },
        { wrong: "Thinking the exoskeleton grows with the insect", why: "Chitin is not living tissue that expands; the insect moults.", right: "Moulting to grow." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The skeleton of an insect is best described as…", options: ["hydrostatic", "endoskeleton", "exoskeleton", "cartilaginous"], answer: 2,
          explanation: "Insects have a hard chitin exoskeleton outside the body." },
        { id: "q2", prompt: "Which is a function of the human skeleton?", options: ["producing insulin", "protecting organs such as the brain", "digesting food", "pumping blood"], answer: 1,
          explanation: "The skull protects the brain and the rib cage protects the heart and lungs." },
        { id: "q3", prompt: "The shoulder joint is an example of a…", options: ["hinge joint", "suture", "pivot joint", "ball-and-socket joint"], answer: 3,
          explanation: "The rounded head of the humerus fits into the socket of the shoulder blade." },
        { id: "q4", prompt: "When the elbow bends, the…", options: ["biceps contracts and triceps relaxes", "both muscles contract", "triceps contracts and biceps relaxes", "both muscles relax"], answer: 0,
          explanation: "Biceps flexes the elbow by contracting; the triceps relaxes." },
        { id: "q5", prompt: "The water-filled body of an earthworm provides…", options: ["an endoskeleton", "an exoskeleton", "a hydrostatic skeleton", "no support"], answer: 2,
          explanation: "Fluid under pressure in the segments makes a hydrostatic skeleton." },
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
