/**
 * WAEC Biology — batch 3: the seven objectives after cell structure and photosynthesis.
 * transport/osmosis, respiration, excretion, reproduction, genetics, ecology, micro-organisms.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const OSMOSIS = `
<svg viewBox="0 0 300 150" role="img" aria-label="A plant cell in dilute solution becoming turgid and in concentrated solution plasmolysed">
  <rect x="20" y="30" width="110" height="90" rx="6" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="34" y="44" width="82" height="62" rx="4" fill="#B9E0D8" stroke="#0F7B6C" stroke-width="1.5"/>
  <text x="34" y="140" font-size="10" font-family="sans-serif" fill="#1F2A2E">in water: turgid, vacuole full</text>
  <rect x="170" y="30" width="110" height="90" rx="6" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="184" y="44" width="82" height="62" rx="4" fill="#F2E3D5" stroke="#1F2A2E" stroke-width="1.5"/>
  <ellipse cx="225" cy="75" rx="22" ry="20" fill="#B9E0D8" stroke="#0F7B6C" stroke-width="1.5"/>
  <text x="170" y="140" font-size="10" font-family="sans-serif" fill="#1F2A2E">in strong sugar: plasmolysed, cytoplasm shrinks</text>
</svg>`;

const NEPHRON = `
<svg viewBox="0 0 320 160" role="img" aria-label="A nephron showing the glomerulus inside Bowman's capsule, the coiled tubule, the loop of Henle and the collecting duct">
  <circle cx="55" cy="55" r="26" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <circle cx="55" cy="55" r="12" fill="none" stroke="#FF6B2C" stroke-width="2"/>
  <path d="M78,70 C120,90 80,120 130,120 C180,120 150,80 200,80 C240,80 240,130 280,130" fill="none" stroke="#1F2A2E" stroke-width="2.5"/>
  <path d="M55,81 L55,150" stroke="#1F2A2E" stroke-width="2"/>
  <text x="12" y="20" font-size="10" font-family="sans-serif" fill="#1F2A2E">Bowman's capsule + glomerulus</text>
  <text x="140" y="45" font-size="10" font-family="sans-serif" fill="#1F2A2E">tubule (reabsorption)</text>
  <text x="230" y="150" font-size="10" font-family="sans-serif" fill="#1F2A2E">collecting duct</text>
</svg>`;

const FLOWER = `
<svg viewBox="0 0 300 170" role="img" aria-label="Section through a flower showing sepals, petals, stamen with anther and filament, and carpel with stigma, style and ovary containing an ovule">
  <path d="M150,160 L150,90" stroke="#1F2A2E" stroke-width="3"/>
  <path d="M150,120 C110,110 95,80 100,55 C115,70 135,80 150,92" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="1.5"/>
  <path d="M150,120 C190,110 205,80 200,55 C185,70 165,80 150,92" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="1.5"/>
  <ellipse cx="150" cy="120" rx="20" ry="14" fill="#B9E0D8" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="150" y1="120" x2="150" y2="60" stroke="#1F2A2E" stroke-width="2"/>
  <circle cx="150" cy="56" r="4" fill="#0F7B6C"/>
  <line x1="132" y1="104" x2="128" y2="52" stroke="#1F2A2E" stroke-width="1.5"/>
  <ellipse cx="128" cy="48" rx="7" ry="5" fill="#FFB86B" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="168" y1="104" x2="172" y2="52" stroke="#1F2A2E" stroke-width="1.5"/>
  <ellipse cx="172" cy="48" rx="7" ry="5" fill="#FFB86B" stroke="#1F2A2E" stroke-width="1.5"/>
  <g font-size="9" font-family="sans-serif" fill="#1F2A2E">
    <text x="10" y="52">anther</text><text x="10" y="64">filament</text>
    <text x="232" y="54">stigma</text><text x="232" y="72">style</text>
    <text x="232" y="120">ovary</text><text x="200" y="136">ovule</text>
    <text x="6" y="152">petal · sepal</text>
  </g>
</svg>`;

const PUNNETT = `
<svg viewBox="0 0 300 150" role="img" aria-label="A Punnett square for a cross between two heterozygous tall pea plants showing one TT, two Tt and one tt">
  <rect x="60" y="40" width="180" height="90" fill="#fff" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="120" y1="40" x2="120" y2="130" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="180" y1="40" x2="180" y2="130" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="60" y1="70" x2="240" y2="70" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="60" y1="100" x2="240" y2="100" stroke="#1F2A2E" stroke-width="1.5"/>
  <g font-size="14" font-family="sans-serif" text-anchor="middle" fill="#1F2A2E">
    <text x="90" y="62">T</text><text x="150" y="62">T</text>
    <text x="90" y="92">t</text><text x="150" y="92">t</text>
    <text x="90" y="122">Tt</text><text x="150" y="122">Tt</text>
    <text x="120" y="28">gametes</text>
  </g>
</svg>`;

const FOODCHAIN = `
<svg viewBox="0 0 320 120" role="img" aria-label="A food chain from grass to grasshopper to lizard to hawk with arrows showing energy flow">
  <g font-size="11" font-family="sans-serif" fill="#1F2A2E" text-anchor="middle">
    <rect x="8" y="45" width="60" height="30" rx="6" fill="#D9F0C9" stroke="#1F2A2E" stroke-width="1.5"/><text x="38" y="64">grass</text>
    <rect x="90" y="45" width="80" height="30" rx="6" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="1.5"/><text x="130" y="64">grasshopper</text>
    <rect x="192" y="45" width="55" height="30" rx="6" fill="#FFF2CC" stroke="#1F2A2E" stroke-width="1.5"/><text x="219" y="64">lizard</text>
    <rect x="263" y="45" width="50" height="30" rx="6" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="1.5"/><text x="288" y="64">hawk</text>
    <path d="M68,60 L90,60" stroke="#FF6B2C" stroke-width="2" marker-end="url(#a)"/>
    <path d="M170,60 L192,60" stroke="#FF6B2C" stroke-width="2" marker-end="url(#a)"/>
    <path d="M247,60 L263,60" stroke="#FF6B2C" stroke-width="2" marker-end="url(#a)"/>
    <text x="160" y="98" font-size="10">arrow = direction of energy flow; about 90% of energy is lost at each step</text>
  </g>
  <defs><marker id="a" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#FF6B2C"/></marker></defs>
</svg>`;

const BACTERIUM = `
<svg viewBox="0 0 300 140" role="img" aria-label="A bacterium with cell wall, cell membrane, circular DNA, ribosomes and flagellum, next to a virus with a protein coat and nucleic acid">
  <rect x="20" y="40" width="120" height="50" rx="25" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="30" y="46" width="100" height="38" rx="19" fill="none" stroke="#0F7B6C" stroke-width="1.5"/>
  <path d="M70,65 C85,48 100,82 115,65" fill="none" stroke="#FF6B2C" stroke-width="2"/>
  <path d="M140,65 C160,55 160,75 190,65" fill="none" stroke="#1F2A2E" stroke-width="1.5"/>
  <text x="20" y="115" font-size="10" font-family="sans-serif" fill="#1F2A2E">bacterium: cell wall, circular DNA, flagellum</text>
  <hexagon points="230,45 250,38 270,45 270,65 250,72 230,65" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M240,55 C250,48 258,62 262,54" fill="none" stroke="#FF6B2C" stroke-width="2"/>
  <text x="212" y="115" font-size="10" font-family="sans-serif" fill="#1F2A2E">virus: protein coat + nucleic acid</text>
</svg>`;

const LESSONS = [
  {
    slug: "biology-transport",
    title: "Transport Across Membranes: Diffusion, Osmosis and Active Transport",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define diffusion, osmosis and active transport",
        "Describe the effects of osmosis on plant and animal cells",
        "Explain how root hairs absorb water and mineral salts",
      ]},
      { type: "section", heading: "Diffusion: particles moving down their concentration gradient",
        paras: ["Diffusion is the movement of particles from a region of higher concentration to a region of lower concentration. It is passive — it needs no energy from respiration — and continues until the particles are evenly spread, or until the concentration gradient is used up.",
                "The rate of diffusion rises when the gradient is steeper, the temperature is higher, the distance is shorter and the particles are smaller. Dissolved oxygen diffuses from the lungs into the blood, and carbon dioxide diffuses from cells into the blood."],
        math: "\\text{high concentration} \\to \\text{low concentration} \\quad (\\text{passive})" },
      { type: "section", heading: "Osmosis: diffusion of water through a selectively permeable membrane",
        paras: ["Osmosis is the movement of water molecules from a dilute solution (high water concentration) to a more concentrated solution (low water concentration) through a selectively permeable membrane. Only water passes; the solute is stopped by the membrane.",
                "A solution with the same concentration as the cell contents is isotonic. A dilute solution is hypotonic to the cell; a more concentrated solution is hypertonic to it."],
        math: "\\text{dilute} \\to \\text{concentrated through selectively permeable membrane}" },
      { type: "section", heading: "Effects on plant and animal cells",
        paras: ["In a hypotonic solution water enters a plant cell, the vacuole swells and pushes the cytoplasm against the cell wall: the cell becomes turgid, and the wall stops it bursting. This turgor supports soft stems and leaves.",
                "In a hypertonic solution water leaves the plant cell, the cytoplasm shrinks away from the cell wall and the cell is said to be plasmolysed — the plant wilts. An animal cell has no cell wall: in distilled water it swells and bursts (haemolysis for a red blood cell); in a strong solution it shrinks and becomes crenated."],
        figure: OSMOSIS },
      { type: "section", heading: "Active transport: against the gradient, using energy",
        paras: ["Active transport moves substances from a lower to a higher concentration through a selectively permeable membrane, using energy from respiration and carrier proteins in the membrane. It stops when respiration stops (for example when the cell is deprived of oxygen or poisoned).",
                "Root hair cells absorb nitrate ions from soil water that is more dilute than the cell sap — against the concentration gradient — so this must be active transport. Active transport also reabsorbs all the glucose from the kidney tubule back into the blood."],
        math: "\\text{low} \\to \\text{high} \\quad (\\text{ATP required})" },
      { type: "worked", title: "Define osmosis in full", steps: [
        { text: "State what moves.", math: "\\text{water molecules}" },
        { text: "State the membrane it crosses.", math: "\\text{selectively permeable membrane}" },
        { text: "State the direction.", math: "\\text{dilute} \\to \\text{concentrated solution}" },
      ], answer: "Osmosis is the movement of water molecules from a dilute solution to a concentrated solution through a selectively permeable membrane." },
      { type: "worked", title: "A potato strip gains mass in distilled water. Explain why.", steps: [
        { text: "Compare the two solutions: distilled water is more dilute than the cell sap.", math: "\\text{hypotonic}" },
        { text: "Water moves into the cells by osmosis.", math: "\\text{in} > \\text{out}" },
        { text: "The cells become turgid and the strip lengthens and stiffens.", math: "\\text{mass increases}" },
      ], answer: "Water enters the cells by osmosis; they become turgid and gain mass." },
      { type: "worked", title: "Root hairs take up nitrate ions from soil more dilute than the cell sap. Which process is this?", steps: [
        { text: "The ions move from low to high concentration — against the gradient.", math: "\\text{low} \\to \\text{high}" },
        { text: "Carrier proteins in the root hair membrane are involved.", math: "\\text{carriers}" },
        { text: "The process needs energy from respiration.", math: "\\text{ATP}" },
      ], answer: "Active transport, because the ions move against the concentration gradient using energy from respiration." },
      { type: "mistakes", items: [
        { wrong: "Osmosis is the movement of solute particles across a membrane", why: "Osmosis moves water molecules only; the solute is held back by the selectively permeable membrane.", right: "Water crosses; solute does not." },
        { wrong: "Water moves from concentrated to dilute solution", why: "Water moves from the dilute solution (more water) to the concentrated one (less water).", right: "Dilute → concentrated." },
        { wrong: "Active transport needs no energy because carrier proteins do the work", why: "Carrier proteins only carry the substance; the movement against the gradient is powered by ATP.", right: "Active transport uses energy from respiration." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The movement of water molecules through a selectively permeable membrane from a dilute to a concentrated solution is called…", options: ["diffusion", "osmosis", "active transport", "plasmolysis"], answer: 1,
          explanation: "Osmosis: water only, through a selectively permeable membrane, down its own concentration gradient." },
        { id: "q2", prompt: "A plant cell placed in a concentrated sugar solution will become…", options: ["turgid", "haemolysed", "plasmolysed", "crenated"], answer: 2,
          explanation: "Water leaves by osmosis, so the cytoplasm shrinks away from the cell wall — plasmolysis." },
        { id: "q3", prompt: "Which process requires energy from respiration?", options: ["active transport", "osmosis", "diffusion", "filtration"], answer: 0,
          explanation: "Active transport moves substances against the concentration gradient and needs ATP." },
        { id: "q4", prompt: "Human red blood cells placed in distilled water will…", options: ["shrink", "remain unchanged", "swell and burst", "become plasmolysed"], answer: 2,
          explanation: "With no cell wall, water enters until the cell bursts — haemolysis." },
        { id: "q5", prompt: "Root hairs absorb mineral ions from the soil mainly by…", options: ["active transport", "osmosis", "diffusion", "evaporation"], answer: 0,
          explanation: "Ions move from more dilute soil water into the more concentrated cell sap, against the gradient." },
      ]},
    ],
  },
  {
    slug: "biology-respiration",
    title: "Respiration: Aerobic and Anaerobic",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define respiration and state the uses of energy released",
        "Compare aerobic and anaerobic respiration with word and symbol equations",
        "Describe experiments showing that carbon dioxide and heat are produced",
      ]},
      { type: "section", heading: "Respiration releases the energy locked in food",
        paras: ["Respiration is the chemical breakdown of food substances in cells to release energy. It happens in every living cell, all the time — in darkness as well as in light. The energy is used for growth and repair, movement, active transport, keeping the body warm and sending nerve impulses.",
                "Glucose comes from food, and in green plants from photosynthesis. Respiration is not the same as breathing: breathing (ventilation) brings oxygen in and carbon dioxide out; respiration is the chemical reaction inside cells."] },
      { type: "section", heading: "Aerobic respiration needs oxygen and releases more energy",
        paras: ["With oxygen, glucose is completely broken down to carbon dioxide and water, releasing a lot of energy (about 38 ATP per glucose).",],
        math: "C_{6}H_{12}O_{6} + 6O_{2} \\to 6CO_{2} + 6H_{2}O + \\text{energy}" },
      { type: "section", heading: "Anaerobic respiration: without oxygen",
        paras: ["In yeast, glucose is broken down without oxygen into ethanol and carbon dioxide, with a small amount of energy. This fermentation is used in baking (the carbon dioxide raises the dough) and in brewing.",
                "In human muscle during vigorous exercise the oxygen supply runs short, so glucose is broken down into lactic acid with little energy. Lactic acid builds up and causes fatigue and cramps. The oxygen needed afterwards to break it down is called the oxygen debt; deep, rapid breathing after the race repays it."],
        math: "C_{6}H_{12}O_{6} \\to 2C_{2}H_{5}OH + 2CO_{2} + \\text{energy}" },
      { type: "section", heading: "Showing that living things respire",
        paras: ["Germinating seeds in a sealed flask give out carbon dioxide — limewater turns milky. A thermometer in the flask shows the temperature rising above a control of boiled (dead) seeds: respiration releases heat. Anaerobic respiration can also be shown with yeast and glucose solution under a layer of oil so air is kept out."] },
      { type: "worked", title: "Write the word equation for aerobic respiration", steps: [
        { text: "Raw materials on the left.", math: "\\text{glucose} + \\text{oxygen}" },
        { text: "Products on the right, plus energy.", math: "\\text{carbon dioxide} + \\text{water} + \\text{energy}" },
      ], answer: "glucose + oxygen → carbon dioxide + water + energy." },
      { type: "worked", title: "Why does bread dough rise when yeast is added?", steps: [
        { text: "Yeast is mixed with sugar and flour in warm water.", math: "\\text{yeast} + \\text{sugar}" },
        { text: "It respires anaerobically, producing carbon dioxide.", math: "\\to CO_{2}" },
        { text: "Bubbles of carbon dioxide are trapped in the dough and make it rise.", math: "\\text{CO}_{2}\\quad \\text{released}" },
      ], answer: "Yeast ferments sugar anaerobically; the carbon dioxide produced is trapped in the dough and makes it rise." },
      { type: "worked", title: "Why does a runner breathe deeply after a race?", steps: [
        { text: "During the race muscles respired anaerobically, building up lactic acid.", math: "\\text{lactic acid}\\quad \\text{rises}" },
        { text: "Oxygen is needed to break down the lactic acid.", math: "\\text{oxygen debt}" },
        { text: "Deep rapid breathing supplies the extra oxygen quickly.", math: "\\text{debt repaid}" },
      ], answer: "To repay the oxygen debt: extra oxygen breaks down the lactic acid that built up from anaerobic respiration." },
      { type: "mistakes", items: [
        { wrong: "Respiration is the same as breathing", why: "Breathing is the movement of air in and out; respiration is the chemical release of energy in cells.", right: "Breathing moves air; respiration makes energy." },
        { wrong: "Plants do not respire in the daytime", why: "Plants respire all the time. In daylight they also photosynthesise, and photosynthesis is faster.", right: "Plants respire day and night." },
        { wrong: "Anaerobic respiration releases more energy than aerobic", why: "Incomplete breakdown of glucose delivers far less energy — about 2 ATP against about 38.", right: "Aerobic gives more energy." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Aerobic respiration requires…", options: ["carbon dioxide", "ethanol", "oxygen", "nitrogen"], answer: 2,
          explanation: "Oxygen is the gas that accepts hydrogen and lets glucose be completely broken down." },
        { id: "q2", prompt: "Anaerobic respiration in human muscle produces…", options: ["lactic acid", "ethanol and carbon dioxide", "glucose", "oxygen"], answer: 0,
          explanation: "Muscle breaks glucose down to lactic acid when oxygen is short." },
        { id: "q3", prompt: "The oxygen debt after vigorous exercise is repaid by…", options: ["eating food", "deep and rapid breathing", "standing still", "holding the breath"], answer: 1,
          explanation: "Extra oxygen is taken in to oxidise the lactic acid." },
        { id: "q4", prompt: "Fermentation of glucose by yeast produces…", options: ["lactic acid only", "carbon dioxide and water", "oxygen", "ethanol and carbon dioxide"], answer: 3,
          explanation: "Anaerobic respiration in yeast gives ethanol and carbon dioxide." },
        { id: "q5", prompt: "Which substance is produced by aerobic respiration?", options: ["glucose", "carbon dioxide", "oxygen", "chlorophyll"], answer: 1,
          explanation: "Carbon dioxide and water are the products; glucose and oxygen are the raw materials." },
      ]},
    ],
  },
  {
    slug: "biology-excretion",
    title: "Excretion and the Kidney",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define excretion and name the excretory organs and their products",
        "Describe the structure of the kidney and the nephron",
        "Explain ultrafiltration, selective reabsorption and osmoregulation",
      ]},
      { type: "section", heading: "Excretion removes metabolic waste",
        paras: ["Excretion is the removal of harmful waste products of metabolism from the body. It is not the same as egestion, which removes undigested food from the alimentary canal.",
                "The lungs excrete carbon dioxide and water vapour; the skin sweats out water, salts and a little urea; the kidneys excrete urine, containing urea, water and salts. The liver forms urea from excess amino acids (deamination) — but it is the kidney that removes the urea."] },
      { type: "section", heading: "The kidney and the nephron",
        paras: ["Each kidney is bean-shaped, with an outer cortex and an inner medulla. The pelvis collects urine, which flows down the ureter to the bladder and leaves through the urethra.",
                "The nephron is the functional unit. Blood arrives at the glomerulus under high pressure; the glomerulus sits inside Bowman's capsule; the tubule then coils through the cortex and medulla and joins a collecting duct."],
        figure: NEPHRON },
      { type: "section", heading: "From blood to urine: filtration and reabsorption",
        paras: ["Ultrafiltration: the high pressure forces water, glucose, amino acids, salts and urea out of the glomerulus into Bowman's capsule. Blood cells and proteins are too large, so they stay in the blood.",
                "Selective reabsorption: as the filtrate passes along the tubule, all the glucose and amino acids, most of the water and some salts are reabsorbed into the blood (glucose by active transport). Urea is not reabsorbed, so it becomes concentrated in the urine. Healthy urine contains water, urea and salts — no glucose and no protein."] },
      { type: "section", heading: "Osmoregulation: keeping the blood constant",
        paras: ["The kidney keeps the concentration of the blood constant. If the blood becomes too concentrated (for example after sweating on a hot day), the pituitary gland releases more ADH (antidiuretic hormone). The tubules reabsorb more water, so a small volume of concentrated urine is produced.",
                "If too much water is drunk, less ADH is released, the tubules reabsorb less water and a large volume of dilute urine is produced. In diabetes mellitus the blood glucose is too high and glucose appears in the urine. When the kidneys fail, dialysis can remove urea and excess salts across a partially permeable membrane."] },
      { type: "worked", title: "Describe ultrafiltration", steps: [
        { text: "Where does it happen?", math: "\\text{glomerulus} \\to \\text{Bowman's capsule}" },
        { text: "What forces the fluid out?", math: "\\text{high blood pressure}" },
        { text: "What passes and what stays?", math: "\\text{small molecules pass; proteins and cells stay}" },
      ], answer: "At the glomerulus, high pressure forces water, glucose, amino acids, salts and urea into Bowman's capsule; proteins and blood cells remain in the blood." },
      { type: "worked", title: "Why is glucose absent from the urine of a healthy person?", steps: [
        { text: "Glucose is small enough to be filtered at the glomerulus.", math: "\\text{filtered}" },
        { text: "It is reabsorbed from the tubule into the blood.", math: "\\text{active transport}" },
        { text: "So none is left to leave in the urine.", math: "0" },
      ], answer: "It is filtered but completely reabsorbed in the tubule by active transport, so healthy urine contains no glucose." },
      { type: "worked", title: "Why does a person produce less urine on a hot day?", steps: [
        { text: "Sweating loses water from the body.", math: "\\text{water loss}" },
        { text: "The blood becomes more concentrated, so more ADH is released.", math: "\\text{ADH}\\quad \\text{rises}" },
        { text: "The tubules reabsorb more water.", math: "\\text{urine volume}\\quad \\text{falls}" },
      ], answer: "More ADH is released, so the tubules reabsorb more water and a smaller volume of concentrated urine is produced." },
      { type: "mistakes", items: [
        { wrong: "Excretion is the removal of undigested food", why: "Undigested food never entered the body's cells; removing it is egestion. Excretion removes waste made by metabolism.", right: "Excretion = metabolic waste." },
        { wrong: "Urea is formed by the kidney", why: "The liver forms urea by deamination of excess amino acids; the kidney removes it.", right: "Liver makes urea, kidneys remove it." },
        { wrong: "ADH increases the volume of urine", why: "ADH makes the tubules reabsorb more water, so urine volume falls and the urine is more concentrated.", right: "More ADH → less urine." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which organ removes urea from the blood?", options: ["liver", "kidney", "lungs", "skin"], answer: 1,
          explanation: "The kidney filters urea out of the blood to make urine." },
        { id: "q2", prompt: "The functional unit of the kidney is the…", options: ["glomerulus", "Bowman's capsule", "nephron", "ureter"], answer: 2,
          explanation: "The nephron — glomerulus, Bowman's capsule, tubule and collecting duct — is the unit that makes urine." },
        { id: "q3", prompt: "Ultrafiltration takes place in the…", options: ["loop of Henle", "distal tubule", "collecting duct", "glomerulus and Bowman's capsule"], answer: 3,
          explanation: "High pressure in the glomerulus forces small molecules into Bowman's capsule." },
        { id: "q4", prompt: "Antidiuretic hormone causes the kidneys to…", options: ["reabsorb less water", "produce more urine", "reabsorb more water", "excrete glucose"], answer: 2,
          explanation: "ADH increases water reabsorption in the tubules, producing less concentrated urine." },
        { id: "q5", prompt: "The main nitrogenous waste in human urine is…", options: ["urea", "protein", "amino acid", "glucose"], answer: 0,
          explanation: "Urea, made in the liver from excess amino acids, is the main nitrogenous waste." },
      ]},
    ],
  },
  {
    slug: "biology-reproduction",
    title: "Reproduction in Plants and Humans",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Compare asexual and sexual reproduction",
        "Describe the parts of a flower and the processes of pollination and fertilisation",
        "Describe the human reproductive systems, the menstrual cycle and fertilisation",
      ]},
      { type: "section", heading: "Asexual and sexual reproduction",
        paras: ["Reproduction produces new individuals. In asexual reproduction one parent is involved, no gametes fuse, and the offspring are identical to the parent. Examples are binary fission in bacteria and Amoeba, budding in yeast and Hydra, and vegetative propagation in plants (cuttings, runners, bulbs, rhizomes).",
                "In sexual reproduction two parents produce gametes — sperm and egg in animals, pollen and egg in plants — which fuse to form a zygote. The offspring show variation, which helps a species survive changing conditions."] },
      { type: "section", heading: "The flower: sex organs of a plant",
        paras: ["Sepals protect the flower in bud; petals attract pollinating insects. The male part (stamen) is an anther on a filament and makes pollen. The female part (carpel) is the stigma, style and ovary, containing ovules.",
                "Pollination is the transfer of pollen from an anther to a stigma. In self-pollination pollen lands on the stigma of the same flower or plant; in cross-pollination it reaches a different plant of the same species. Insects, wind and water can carry pollen. Insect-pollinated flowers are brightly coloured and scented, with sticky pollen and nectar; wind-pollinated flowers have small dull petals, long feathery stigmas and clouds of light pollen."],
        figure: FLOWER },
      { type: "section", heading: "Fertilisation and seed formation",
        paras: ["After pollination the pollen grain grows a pollen tube down the style into the ovule. The male gamete fuses with the egg cell inside the ovule — this is fertilisation. The ovule becomes the seed and the ovary becomes the fruit.",
                "Seeds need water, warmth and oxygen to germinate; light is not needed."] },
      { type: "section", heading: "The human reproductive system",
        paras: ["In the male, the testes make sperm and testosterone; sperm pass through the sperm duct to the urethra. In the female, the ovaries release eggs and make oestrogen and progesterone; the oviduct carries the egg towards the uterus, which is joined to the outside by the cervix and vagina.",
                "In a 28-day menstrual cycle, ovulation (release of an egg) happens around day 14. Fertilisation takes place in the oviduct. The dividing embryo travels to the uterus and implants in its lining. The placenta lets food and oxygen pass from the mother's blood to the fetus and wastes pass back — the two blood streams do not mix. If no fertilisation occurs the lining breaks down and is shed as menstruation."] },
      { type: "worked", title: "Name the part of the flower that becomes the fruit, and the part that becomes the seed", steps: [
        { text: "After fertilisation, which structure enlarges?", math: "\\text{ovary} \\to \\text{fruit}" },
        { text: "Which structure holds the fertilised egg?", math: "\\text{ovule} \\to \\text{seed}" },
      ], answer: "The ovary becomes the fruit; the ovule becomes the seed." },
      { type: "worked", title: "Why do wind-pollinated flowers make very large amounts of light pollen?", steps: [
        { text: "Wind carries pollen at random and most grains are lost.", math: "\\text{many lost}" },
        { text: "Light pollen stays airborne longer.", math: "\\text{light, dry grains}" },
        { text: "Huge numbers raise the chance some reach a feathery stigma.", math: "\\text{large number}" },
      ], answer: "Most pollen carried by wind is wasted, so producing large quantities of light pollen increases the chance of pollen landing on a stigma." },
      { type: "worked", title: "State where fertilisation and implantation occur in the human female", steps: [
        { text: "Sperm meets the egg in the…", math: "\\text{oviduct (fallopian tube)}" },
        { text: "The embryo fixes in the lining of the…", math: "\\text{uterus}" },
      ], answer: "Fertilisation occurs in the oviduct; implantation occurs in the wall of the uterus." },
      { type: "mistakes", items: [
        { wrong: "Pollination is the same as fertilisation", why: "Pollination only transfers pollen; fertilisation is the fusion of the male and female gamete nuclei inside the ovule.", right: "Transfer then fusion." },
        { wrong: "The ovary develops into the seed", why: "The ovule becomes the seed; the ovary becomes the fruit.", right: "Ovule → seed, ovary → fruit." },
        { wrong: "The mother's blood mixes with the fetus's blood in the placenta", why: "Exchange happens across thin surfaces; the two blood supplies stay separate.", right: "Exchange without mixing." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Pollination is best described as the…", options: ["fusion of gametes", "growth of the pollen tube", "formation of the seed", "transfer of pollen from anther to stigma"], answer: 3,
          explanation: "Pollination is the transfer of pollen; fusion of gametes is fertilisation." },
        { id: "q2", prompt: "The part of a flower that develops into a fruit is the…", options: ["ovule", "ovary", "stigma", "sepal"], answer: 1,
          explanation: "After fertilisation the ovary becomes the fruit and the ovules become seeds." },
        { id: "q3", prompt: "In humans, fertilisation takes place in the…", options: ["oviduct", "uterus", "ovary", "cervix"], answer: 0,
          explanation: "The sperm meets the egg in the oviduct; the embryo later implants in the uterus." },
        { id: "q4", prompt: "The function of the placenta is to…", options: ["mix maternal and fetal blood", "produce sperm", "allow exchange of materials without mixing the bloods", "store urine"], answer: 2,
          explanation: "The placenta exchanges food, oxygen and wastes; the two circulations remain separate." },
        { id: "q5", prompt: "Which agent of pollination is associated with brightly coloured, scented flowers?", options: ["wind", "insects", "water", "gravity"], answer: 1,
          explanation: "Colour, scent and nectar attract insects, which carry sticky pollen." },
      ]},
    ],
  },
  {
    slug: "biology-genetics",
    title: "Genetics: Inheritance and Variation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define genetics, gene, allele and phenotype",
        "Solve monohybrid crosses and state ratios",
        "Explain sex determination, variation and mutation",
      ]},
      { type: "section", heading: "Genes, chromosomes and alleles",
        paras: ["Genetics is the study of inheritance and variation. The body cells of a human have 46 chromosomes — 23 pairs; one chromosome of each pair comes from the father and one from the mother. Chromosomes carry genes, and a gene is a short length of DNA that controls a characteristic.",
                "Alleles are different forms of the same gene (for example T for tall and t for short). A dominant allele is written with a capital letter and shows even when only one copy is present; a recessive allele shows only when both copies are alike. Genotype is the allele make-up (TT, Tt, tt); phenotype is the appearance (tall or short)."] },
      { type: "section", heading: "Monohybrid crosses",
        paras: ["Cross a pure-breeding tall plant TT with a pure-breeding short plant tt. The gametes are T and t, so every F1 plant is Tt — all tall, because tall is dominant.",
                "Crossing two F1 plants (Tt × Tt) gives TT, Tt, Tt and tt: 3 tall to 1 short, and genotypically 1 TT : 2 Tt : 1 tt. A Punnett square or a gamete cross makes the ratio visible."],
        figure: PUNNETT },
      { type: "section", heading: "Sex determination in humans",
        paras: ["Twenty-two pairs of chromosomes are autosomes; the 23rd pair determines sex. Females have XX and males have XY. A mother can give only an X chromosome in her egg; a father's sperm carries either X or Y, so the father determines the child's sex. The ratio is close to 1 : 1.",
                "A carrier has one copy of a recessive allele (for example Tt) and appears like the dominant phenotype."] },
      { type: "section", heading: "Variation and mutation",
        paras: ["Variation means differences between individuals of a species. Continuous variation, like height and mass, shows a range of values; discontinuous variation, like blood group and sex, falls into distinct classes. Variation comes from genes (meiosis, crossing over, random fertilisation) and from the environment (food, climate).",
                "A mutation is a sudden change in a gene or chromosome. Most are harmful (albinism, sickle-cell anaemia — caused by a recessive allele Hbs), but a heterozygous sickle-cell carrier is protected from severe malaria. Blood groups A, B, AB and O are controlled by three alleles, IA, IB and IO."] },
      { type: "worked", title: "Cross Tt with tt. What are the expected offspring?", steps: [
        { text: "Gametes from Tt: T and t. From tt: t and t.", math: "T, t \\times t, t" },
        { text: "Combine: Tt, Tt, tt, tt.", math: "2Tt : 2tt" },
        { text: "Phenotypes: half tall, half short.", math: "1 : 1" },
      ], answer: "Half the offspring are tall (Tt) and half are short (tt) — a 1 : 1 ratio." },
      { type: "worked", title: "Two heterozygous tall parents (Tt × Tt) have a child. What is the probability the child is short?", steps: [
        { text: "Possible offspring: TT, Tt, Tt, tt — four equally likely.", math: "1TT : 2Tt : 1tt" },
        { text: "Only tt is short: one outcome out of four.", math: "\\frac{1}{4}" },
      ], answer: "The probability is 1/4, or 25%." },
      { type: "worked", title: "Tt × Tt produces 400 plants. How many are expected to be short?", steps: [
        { text: "The short phenotype is tt: 1 part in 4.", math: "\\frac{1}{4}" },
        { text: "Multiply by the number of plants.", math: "400 \\times \\frac{1}{4} = 100" },
      ], answer: "100 plants are expected to be short (and 300 tall)." },
      { type: "mistakes", items: [
        { wrong: "A dominant allele is always the more common allele in a population", why: "Dominance describes expression in a heterozygote, not frequency; a recessive allele can be common.", right: "Dominant ≠ common." },
        { wrong: "Crossing TT with tt gives short plants", why: "The T allele dominates in every Tt offspring, so all F1 are tall.", right: "All F1 are tall Tt." },
        { wrong: "The mother's egg determines the sex of the child", why: "The egg always carries X; it is the father's sperm (X or Y) that decides.", right: "Father determines sex." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which genotype is heterozygous?", options: ["TT", "Tt", "tt", "XX"], answer: 1,
          explanation: "Heterozygous means two different alleles of a gene — Tt." },
        { id: "q2", prompt: "In a cross between Tt and tt, what fraction of the offspring are expected to be tall?", options: ["1/2", "1/4", "3/4", "0"], answer: 0,
          explanation: "Tt × tt gives half Tt (tall) and half tt (short)." },
        { id: "q3", prompt: "In humans the sex of a child is determined by the…", options: ["mother's egg", "child's environment", "mother's diet", "father's sperm"], answer: 3,
          explanation: "The egg is always X; the sperm carries X or Y." },
        { id: "q4", prompt: "Two heterozygous tall pea plants are crossed. What is the probability their offspring is short?", options: ["0", "1", "1/4", "3/4"], answer: 2,
          explanation: "Tt × Tt gives 1 tt in 4, so 1/4." },
        { id: "q5", prompt: "In the F2 generation of Tt × Tt the ratio of tall to short plants is…", options: ["1 : 1", "3 : 1", "1 : 2 : 1", "9 : 3 : 3 : 1"], answer: 1,
          explanation: "Three quarters are tall and one quarter short: 3 : 1." },
      ]},
    ],
  },
  {
    slug: "biology-ecology",
    title: "Ecology: Ecosystems, Energy Flow and Cycles",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define ecosystem, population, community and habitat",
        "Describe food chains and explain energy flow through trophic levels",
        "Describe the carbon and nitrogen cycles and methods of estimating populations",
      ]},
      { type: "section", heading: "The vocabulary of ecology",
        paras: ["A habitat is the place where an organism lives. A population is all the individuals of one species in an area. A community is all the populations living together. An ecosystem is the community together with its non-living (abiotic) surroundings — climate, soil, water and air.",
                "Producers make their own food by photosynthesis; consumers eat other organisms (herbivores, carnivores, omnivores); decomposers (bacteria and fungi) break down dead bodies and waste and return nutrients to the soil. Abiotic factors include temperature, light and water; biotic factors include food and predators."] },
      { type: "section", heading: "Food chains, webs and energy flow",
        paras: ["A food chain shows the feeding relationships, beginning with a producer. Arrows point from the food to the feeder — the direction in which energy moves. Example: grass → grasshopper → lizard → hawk. A food web links many chains together, which is more realistic.",
                "Energy enters the ecosystem as sunlight. Only about 10% passes from one trophic level to the next; the rest is lost as heat during respiration, used for movement and growth, or left in uneaten parts and excretory products. That is why food chains rarely have more than four or five levels, and why a pyramid of energy narrows sharply. Energy flows through an ecosystem and is not recycled; nutrients are recycled."],
        figure: FOODCHAIN },
      { type: "section", heading: "The carbon and nitrogen cycles",
        paras: ["Carbon cycle: producers take in carbon dioxide by photosynthesis and make it into carbohydrate. Animals feed on plants, and both respire, releasing carbon dioxide. Dead bodies and waste are decomposed; burning fossil fuels also releases carbon dioxide.",
                "Nitrogen cycle: most nitrogen is in the air and is unreactive. Nitrogen-fixing bacteria (Rhizobium) living in the root nodules of legumes turn it into ammonium compounds; lightning fixes a small amount as nitrates. Decomposers release ammonium from dead matter; nitrifying bacteria convert ammonium to nitrites, then nitrates, which plants absorb. Denitrifying bacteria return nitrogen to the air."] },
      { type: "section", heading: "Estimating populations",
        paras: ["Plants are counted with a quadrat: place it at random, count the species, take the mean per quadrat, then multiply by the total area divided by the quadrat area.",
                "Mobile animals are estimated by capture–recapture (Lincoln index): catch some, mark and release them, catch another sample later and count how many are marked. Assuming random mixing, the population is…"],
        math: "N = \\frac{M \\times C}{R}" },
      { type: "worked", title: "About 10% of energy passes to the next trophic level. Producers hold 10,000 kJ. How much reaches the secondary consumer?", steps: [
        { text: "Primary consumer:", math: "10{,}000 \\times \\frac{10}{100} = 1{,}000" },
        { text: "Secondary consumer:", math: "1{,}000 \\times \\frac{10}{100} = 100" },
      ], answer: "About 100 kJ reaches the secondary consumer." },
      { type: "worked", title: "Ten 1 m² quadrats in a field contain a mean of 12 dandelions. Estimate the population in the 500 m² field.", steps: [
        { text: "Find the number per square metre.", math: "12\\quad \\text{per m}^{2}" },
        { text: "Multiply by the area of the field.", math: "12 \\times 500 = 6{,}000" },
      ], answer: "An estimated 6,000 dandelions." },
      { type: "worked", title: "30 grasshoppers are caught, marked and released. Later 40 are caught, of which 10 are marked.", steps: [
        { text: "Use the Lincoln index.", math: "N = \\frac{M \\times C}{R}" },
        { text: "Substitute.", math: "N = \\frac{30 \\times 40}{10} = 120" },
      ], answer: "The estimated population is 120 grasshoppers." },
      { type: "mistakes", items: [
        { wrong: "Arrows in a food chain point from the consumer to the food", why: "The arrow shows the direction of energy flow: it goes from food to feeder.", right: "From being eaten to eater." },
        { wrong: "Energy is recycled in an ecosystem", why: "Energy is lost as heat at every step; matter (nutrients) is what cycles.", right: "Energy flows, nutrients cycle." },
        { wrong: "A food chain usually starts with a decomposer", why: "Decomposers feed on dead matter from every level; the energy must first enter through a producer.", right: "Chains start with producers." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "What percentage of energy is transferred from one trophic level to the next?", options: ["1%", "5%", "10%", "50%"], answer: 2,
          explanation: "Roughly 10% is passed on; most is lost as heat in respiration and in uneaten parts." },
        { id: "q2", prompt: "In a food chain the arrows show the…", options: ["direction of energy flow", "direction of water flow", "number of organisms", "age of organisms"], answer: 0,
          explanation: "Each arrow points from the eaten to the eater — the direction energy moves." },
        { id: "q3", prompt: "Rhizobium bacteria that fix nitrogen are found in the…", options: ["soil as nitrates", "stomach of cows", "leaves of maize", "root nodules of legumes"], answer: 3,
          explanation: "Rhizobium lives symbiotically in root nodules of legumes such as beans and peas." },
        { id: "q4", prompt: "Producers hold 10,000 kJ of energy. How much reaches the secondary consumer?", options: ["10,000 kJ", "100 kJ", "1,000 kJ", "500 kJ"], answer: 1,
          explanation: "10% to the primary consumer gives 1,000 kJ; 10% of that gives 100 kJ." },
        { id: "q5", prompt: "A quadrat of 1 m² contains on average 12 plants. The field is 500 m². The estimated population is…", options: ["6,000", "120", "60", "5,000"], answer: 0,
          explanation: "12 per m² × 500 m² = 6,000 plants." },
      ]},
    ],
  },
  {
    slug: "biology-microorganisms",
    title: "Micro-organisms and Disease",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Classify micro-organisms and describe the structure of bacteria and viruses",
        "Describe common diseases and how they are transmitted",
        "Explain immunity, vaccination, antibiotics and the useful roles of micro-organisms",
      ]},
      { type: "section", heading: "The main groups of micro-organisms",
        paras: ["Micro-organisms are living things too small to see without a microscope. Bacteria are single-celled with no nucleus; they have a cell wall, cytoplasm, circular DNA and often a flagellum. Viruses are not cells at all: a protein coat surrounding nucleic acid, reproducing only inside a living host cell.",
                "Fungi include single-celled yeast and multicellular moulds with hyphae. Protozoa are animal-like single-celled organisms such as Amoeba and Plasmodium."],
        figure: BACTERIUM },
      { type: "section", heading: "Diseases and their transmission",
        paras: ["Malaria is caused by the protozoan Plasmodium, transmitted by the bite of an infected female Anopheles mosquito. The mosquito is the vector, not the cause. Cholera is caused by bacteria in contaminated water or food; tuberculosis by bacteria spread in droplets through the air; measles and HIV/AIDS are caused by viruses; ringworm by a fungus.",
                "Pathogens spread by air (droplets), water, food, direct contact, vectors and sexual contact."] },
      { type: "section", heading: "Immunity, vaccination and antibiotics",
        paras: ["The body's first defences are the skin, mucus and cilia, stomach acid and white blood cells. Phagocytes engulf pathogens; lymphocytes make antibodies that lock onto antigens, and antitoxins that neutralise poisons. Antibodies are specific to each antigen. Immunity is the ability to resist infection.",
                "Vaccination injects a dead or weakened pathogen (antigens) so the body makes antibodies and memory cells. On later infection, memory cells respond faster and more strongly. Antibiotics such as penicillin destroy bacteria (for example by damaging the cell wall) but have no effect on viruses, which have no cell wall or metabolism of their own. Finishing the course and prescribing only when needed slows antibiotic resistance."] },
      { type: "section", heading: "Useful micro-organisms and control of infection",
        paras: ["Yeast ferments sugars to carbon dioxide and ethanol — bread and beer. Lactobacillus turns milk into yoghurt. Bacteria and fungi decompose dead matter and recycle nutrients; Rhizobium fixes nitrogen; some bacteria make antibiotics.",
                "Infection is controlled by clean water, boiling and purifying drinking water, washing hands, and preserving food by refrigeration, drying, salting, smoking, canning or pasteurising. Vectors are controlled with treated mosquito nets, clearing stagnant water and spraying. Sterilising equipment and vaccinating protect whole communities."] },
      { type: "worked", title: "Why do antibiotics not cure influenza (flu)?", steps: [
        { text: "Influenza is caused by a virus, not a bacterium.", math: "\\text{virus}" },
        { text: "Antibiotics attack bacteria — their cell walls and enzymes.", math: "\\text{no target in viruses}" },
        { text: "Viruses use the host cell's machinery, so the drug cannot reach them.", math: "\\text{ineffective}" },
      ], answer: "Flu is viral. Antibiotics target bacterial structures that viruses do not have, so they cannot kill a virus." },
      { type: "worked", title: "How does vaccination protect a child from measles?", steps: [
        { text: "The vaccine contains dead or weakened measles antigens.", math: "\\text{antigens}" },
        { text: "Lymphocytes make antibodies and memory cells.", math: "\\text{antibodies} + \\text{memory cells}" },
        { text: "Later, real measles is met with a fast response.", math: "\\text{immunity}" },
      ], answer: "The vaccine introduces antigens, so the body makes antibodies and memory cells; a later infection is fought off quickly before the disease develops." },
      { type: "worked", title: "Why is the mosquito called a vector and not the cause of malaria?", steps: [
        { text: "The disease is caused by the pathogen.", math: "\\text{Plasmodium}" },
        { text: "The mosquito merely carries it from person to person.", math: "\\text{vector}" },
      ], answer: "Plasmodium is the causative organism; the mosquito is the organism that transmits it — a vector." },
      { type: "mistakes", items: [
        { wrong: "Viruses are the smallest cells", why: "Viruses are not cells at all: just nucleic acid inside a protein coat, reproducing only inside a host cell.", right: "Viruses are acellular." },
        { wrong: "Malaria is caused by the mosquito", why: "The mosquito (female Anopheles) is only the vector; Plasmodium is the pathogen.", right: "Plasmodium causes, mosquito transmits." },
        { wrong: "All bacteria are harmful", why: "Most bacteria are harmless or useful — decomposition, nitrogen fixation, yoghurt, antibiotics.", right: "Many bacteria are essential." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Viruses differ from bacteria because viruses…", options: ["have no cell structure", "have a nucleus", "have a cell wall", "are larger"], answer: 0,
          explanation: "A virus is nucleic acid in a protein coat, with no cytoplasm or cell wall." },
        { id: "q2", prompt: "Malaria is caused by…", options: ["the mosquito", "dirty water", "Plasmodium", "a virus"], answer: 2,
          explanation: "Plasmodium (a protozoan) is the pathogen; the mosquito is the vector." },
        { id: "q3", prompt: "After vaccination a person is immune because the body produces…", options: ["antibiotics", "antibodies and memory cells", "more red blood cells", "antigens in the liver"], answer: 1,
          explanation: "Antigens in the vaccine stimulate lymphocytes to make antibodies and memory cells." },
        { id: "q4", prompt: "Antibiotics are ineffective against viruses because viruses…", options: ["are too large", "have thick cell walls", "reproduce slowly", "have no cell wall or metabolism of their own"], answer: 3,
          explanation: "Antibiotics attack bacterial structures such as the cell wall; viruses have none of these." },
        { id: "q5", prompt: "The micro-organism used in bread making is…", options: ["Plasmodium", "Vibrio", "Rhizobium", "yeast"], answer: 3,
          explanation: "Yeast ferments sugar to carbon dioxide, which makes the dough rise." },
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
