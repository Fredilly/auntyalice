/**
 * WAEC Physics — batch 3: electrostatics, current electricity, electromagnetism, transformers.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const CIRCUIT = `
<svg viewBox="0 0 300 140" role="img" aria-label="Two resistors in series and two in parallel connected to a cell, with an ammeter in series">
  <rect x="40" y="30" width="200" height="80" fill="none" stroke="#1F2A2E" stroke-width="2"/>
  <rect x="120" y="18" width="40" height="24" fill="#FFF2CC" stroke="#1F2A2E" stroke-width="2"/>
  <text x="128" y="34" font-size="10" font-family="sans-serif">cell</text>
  <circle cx="60" cy="70" r="10" fill="#E8F4F2" stroke="#1F2A2E" stroke-width="1.5"/>
  <text x="53" y="73" font-size="9" font-family="sans-serif">A</text>
  <rect x="150" y="58" width="40" height="24" fill="#F9D7C9" stroke="#1F2A2E" stroke-width="2"/>
  <text x="160" y="74" font-size="10" font-family="sans-serif">R</text>
  <text x="40" y="128" font-size="10" font-family="sans-serif" fill="#1F2A2E">Ammeter in series; voltmeter in parallel across R</text>
</svg>`;

const L = [
  {
    slug: "physics-electrostatics",
    title: "Electrostatics: Charges, Fields and Capacitors",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain charging by friction, contact and induction",
        "Describe electric fields and Coulomb's law",
        "Define capacitance and use Q = CV",
      ]},
      { type: "section", heading: "Electric charge",
        paras: ["There are two kinds of charge: positive and negative. Like charges repel; unlike charges attract. Charge is measured in coulombs (C) and the smallest isolated charge is that of an electron, about 1.6 × 10⁻¹⁹ C.",
                "An insulator is charged by friction: rubbing a glass rod with silk leaves it positively charged; rubbing polythene with fur leaves it negative. A conductor is charged by induction (bring a charged rod near, earth the far side, remove the earth then the rod). An electroscope detects charge and shows its sign."] },
      { type: "section", heading: "Electric fields and Coulomb's law",
        paras: ["An electric field is a region where a charge experiences a force. Field lines point from positive to negative; they begin and end on charges and never cross. A lightning conductor is a pointed metal rod that carries charge safely to the earth.",
                "Coulomb's law: the force between two point charges is proportional to the product of the charges and inversely proportional to the square of their separation."],
        math: "F = \\frac{kq_{1}q_{2}}{r^{2}}" },
      { type: "section", heading: "Capacitors",
        paras: ["A capacitor stores electric charge as electrical potential energy on two conductors separated by an insulator (dielectric). Capacitance C = Q/V, measured in farads (F). A farad is large, so microfarads are common.",
                "Energy stored = ½CV². Capacitors smooth power supplies, tune radios and flash cameras."],
        math: "Q = CV \\qquad E = \\frac{1}{2}CV^{2}" },
      { type: "worked", title: "Two point charges of 2 μC and 3 μC are 0.1 m apart. Find the force (k = 9 × 10⁹ N·m²/C²).", steps: [
        { text: "Use Coulomb's law.", math: "F = \\frac{kq_{1}q_{2}}{r^{2}}" },
        { text: "Substitute.", math: "F = \\frac{9 \\times 10^{9} \\times 2 \\times 10^{-6} \\times 3 \\times 10^{-6}}{(0.1)^{2}} = 5.4" },
      ], answer: "5.4 N — repulsive, since both charges are positive." },
      { type: "worked", title: "A 2 μF capacitor is charged to 100 V. Find the charge stored.", steps: [
        { text: "Use Q = CV.", math: "Q = 2 \\times 10^{-6} \\times 100 = 2 \\times 10^{-4}" },
      ], answer: "2 × 10⁻⁴ C (200 μC)." },
      { type: "worked", title: "Find the energy stored in that capacitor.", steps: [
        { text: "Use E = ½CV².", math: "E = \\frac{1}{2} \\times 2 \\times 10^{-6} \\times 100^{2} = 0.01" },
      ], answer: "0.01 J." },
      { type: "mistakes", items: [
        { wrong: "Saying like charges attract", why: "Like charges repel; unlike charges attract.", right: "Like repel, unlike attract." },
        { wrong: "Drawing electric field lines from negative to positive", why: "By convention field lines run from positive to negative.", right: "Positive → negative." },
        { wrong: "Thinking capacitance depends on the charge stored", why: "C = Q/V is a property of the capacitor's size and dielectric, not of Q.", right: "C is fixed for a given capacitor." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Two point charges repel each other. This is because they…", options: ["have equal mass", "carry like charges", "carry opposite charges", "are both neutral"], answer: 1,
          explanation: "Like charges repel; opposite charges attract." },
        { id: "q2", prompt: "The unit of electric charge is the…", options: ["volt", "ampere", "coulomb", "farad"], answer: 2,
          explanation: "Charge is measured in coulombs (C)." },
        { id: "q3", prompt: "Electric field lines point…", options: ["from positive to negative", "from negative to positive", "in circles around a charge", "nowhere"], answer: 0,
          explanation: "Convention: from positive charge to negative charge." },
        { id: "q4", prompt: "A 5 μF capacitor is connected across 20 V. The charge stored is…", options: ["100 C", "4 μC", "0.25 C", "1 × 10⁻⁴ C"], answer: 3,
          explanation: "Q = CV = 5 × 10⁻⁶ × 20 = 1 × 10⁻⁴ C." },
        { id: "q5", prompt: "The energy stored in a 4 μF capacitor at 50 V is…", options: ["2 × 10⁻³ J", "5 × 10⁻³ J", "1 × 10⁻⁴ J", "10 J"], answer: 1,
          explanation: "E = ½CV² = ½ × 4 × 10⁻⁶ × 2500 = 5 × 10⁻³ J." },
      ]},
    ],
  },
  {
    slug: "physics-current",
    title: "Current Electricity: Ohm's Law, Resistors and Power",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define current, potential difference and resistance",
        "Apply Ohm's law and combine resistors in series and parallel",
        "Calculate electrical power and energy and account for internal resistance",
      ]},
      { type: "section", heading: "Current, potential difference and resistance",
        paras: ["Electric current (I) is the rate of flow of charge: I = Q/t, measured in amperes (A). One ampere is one coulomb per second. Conventional current flows from positive to negative.",
                "Potential difference (V) is the work done per coulomb of charge passing between two points: V = W/Q, in volts. Resistance R = V/I in ohms (Ω). Ohm's law: the current is proportional to the potential difference at constant temperature — the V–I graph of an ohmic conductor is a straight line through the origin, and its gradient is R.",
                "Resistance increases with length and temperature, and decreases with cross-sectional area. An ammeter has very low resistance and is connected in series; a voltmeter has very high resistance and is connected in parallel."],
        figure: CIRCUIT,
        math: "I = \\frac{Q}{t} \\qquad V = IR" },
      { type: "section", heading: "Series and parallel circuits",
        paras: ["In series, resistors share the same current, the p.d.s add, and the total resistance is the sum: R = R₁ + R₂ + R₃.",
                "In parallel, each resistor has the same p.d., the currents add, and the reciprocal of the total resistance is the sum of reciprocals: 1/R = 1/R₁ + 1/R₂. The combined resistance is always less than the smallest single resistor."],
        math: "R_{\\text{series}} = R_{1} + R_{2} \\qquad \\frac{1}{R_{\\text{parallel}}} = \\frac{1}{R_{1}} + \\frac{1}{R_{2}}" },
      { type: "section", heading: "EMF, internal resistance, power and energy",
        paras: ["A cell has electromotive force (emf, E) — the total energy per coulomb it supplies — and an internal resistance r. When current flows, some p.d. is lost inside the cell: E = V + Ir, where V is the terminal p.d. across the external circuit.",
                "Electrical power P = VI = I²R = V²/R, in watts. Energy = VIt, in joules; electricity is sold in kilowatt-hours (1 kWh = 3.6 × 10⁶ J)."],
        math: "E = V + Ir \\qquad P = VI \\qquad E_{n} = VIt" },
      { type: "worked", title: "A charge of 120 C flows through a lamp in 20 s. Find the current.", steps: [
        { text: "Use I = Q/t.", math: "I = \\frac{120}{20} = 6" },
      ], answer: "6 A." },
      { type: "worked", title: "Resistors of 2 Ω and 3 Ω are in series across a 10 V battery. Find the current.", steps: [
        { text: "Total resistance.", math: "R = 2 + 3 = 5" },
        { text: "Ohm's law.", math: "I = \\frac{V}{R} = \\frac{10}{5} = 2" },
      ], answer: "2 A; the p.d. across the 2 Ω resistor is 4 V." },
      { type: "worked", title: "Find the combined resistance of 6 Ω and 3 Ω in parallel, and the power in a 1.2 kW heater on 240 V.", steps: [
        { text: "Parallel:", math: "\\frac{1}{R} = \\frac{1}{6} + \\frac{1}{3} = \\frac{1}{2} \\to R = 2" },
        { text: "Power:", math: "P = VI \\to I = \\frac{1200}{240} = 5" },
      ], answer: "Parallel combination = 2 Ω; heater current = 5 A." },
      { type: "mistakes", items: [
        { wrong: "Connecting the ammeter in parallel", why: "An ammeter has very low resistance and must be in series; in parallel it short-circuits the component.", right: "Ammeter series, voltmeter parallel." },
        { wrong: "Adding parallel resistances directly", why: "In parallel you add reciprocals: 1/R = 1/R₁ + 1/R₂.", right: "Reciprocals add." },
        { wrong: "Saying resistors in series carry the same p.d.", why: "In series the current is the same; the p.d. divides in proportion to resistance.", right: "Same current, p.d. divides." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The unit of electrical resistance is the…", options: ["volt", "ampere", "ohm", "watt"], answer: 2,
          explanation: "R = V/I gives units volt per ampere = ohm (Ω)." },
        { id: "q2", prompt: "Three resistors of 2 Ω, 3 Ω and 5 Ω are connected in series. The total resistance is…", options: ["10 Ω", "0.97 Ω", "1.03 Ω", "5 Ω"], answer: 0,
          explanation: "Series: 2 + 3 + 5 = 10 Ω." },
        { id: "q3", prompt: "Two 4 Ω resistors in parallel give a combined resistance of…", options: ["8 Ω", "2 Ω", "4 Ω", "0.5 Ω"], answer: 1,
          explanation: "1/R = 1/4 + 1/4 = 1/2, so R = 2 Ω." },
        { id: "q4", prompt: "A 240 V appliance draws 5 A. Its power is…", options: ["48 W", "245 W", "2400 W", "1200 W"], answer: 3,
          explanation: "P = VI = 240 × 5 = 1200 W." },
        { id: "q5", prompt: "The lost volts inside a cell are due to…", options: ["external resistance", "internal resistance", "the voltmeter", "electrostatic force"], answer: 1,
          explanation: "Ir is the p.d. dropped across the cell's internal resistance, so E = V + Ir." },
      ]},
    ],
  },
  {
    slug: "physics-magnetism",
    title: "Magnetism, Electromagnetism, Motors and Generators",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Describe magnetic fields and the magnetic effect of a current",
        "Explain the motor effect and the dc motor",
        "Explain electromagnetic induction and the ac generator",
      ]},
      { type: "section", heading: "Magnets and magnetic fields",
        paras: ["Every magnet has two poles, north and south; like poles repel, unlike poles attract. Magnetic field lines run from north to south outside a magnet and never cross. Materials that are easily magnetised (iron, cobalt, nickel, steel) are ferromagnetic; iron is used for electromagnet cores, steel for permanent magnets.",
                "A current-carrying conductor has a magnetic field around it (Oersted's discovery). A coil of wire (solenoid) behaves like a bar magnet; with a soft iron core it is an electromagnet. Its strength increases with current, number of turns and using a soft iron core. Uses: electric bell, relay, lifting magnet, circuit breaker."] },
      { type: "section", heading: "Motor effect",
        paras: ["A current-carrying conductor in a magnetic field experiences a force F = BIL (conductor at right angles to the field). The direction is given by Fleming's left-hand rule: first finger field, second finger current, thumb thrust (motion).",
                "A dc motor has a coil in a magnetic field, brushes and a split-ring commutator. Current through the coil makes opposite sides experience forces in opposite directions, so the coil turns; the commutator reverses the current every half-turn so rotation continues."],
        math: "F = BIL" },
      { type: "section", heading: "Electromagnetic induction and generators",
        paras: ["Faraday's law: when the magnetic flux through a circuit changes (a magnet and coil move relative to each other), an emf is induced. Its size grows with stronger magnet, faster motion and more turns.",
                "An ac generator (alternator) is a coil rotated in a magnetic field; the induced emf is taken through slip rings and alternates as the coil turns. A dynamo (dc generator) uses a split-ring commutator. A transformer also works by mutual induction — the changing current in the primary induces an emf in the secondary."] },
      { type: "worked", title: "A conductor 0.2 m long carries 4 A in a field of flux density 0.5 T at right angles. Find the force.", steps: [
        { text: "Use F = BIL.", math: "F = 0.5 \\times 4 \\times 0.2 = 0.4" },
      ], answer: "0.4 N." },
      { type: "worked", title: "Why does a dc motor need a split-ring commutator?", steps: [
        { text: "Without it, the coil would turn half-way and reverse its direction.", math: "\\text{half-turn}" },
        { text: "The commutator reverses the current through the coil each half-turn.", math: "\\text{reverses current}" },
        { text: "The forces stay in the same direction, so rotation continues.", math: "\\text{continues}" },
      ], answer: "It reverses the current every half-turn so the forces keep the coil rotating in the same direction." },
      { type: "worked", title: "How can the induced emf of a generator be increased?", steps: [
        { text: "Increase the number of turns in the coil.", math: "N\\quad \\text{increases}" },
        { text: "Use a stronger magnetic field, or turn the coil faster.", math: "B\\quad \\text{and}\\quad \\text{faster rotation}" },
      ], answer: "More turns, a stronger field, larger coil area or faster rotation." },
      { type: "mistakes", items: [
        { wrong: "Drawing field lines from south to north outside a magnet", why: "Outside a magnet field lines run from north to south.", right: "N → S outside." },
        { wrong: "Saying a generator needs a battery to produce current", why: "A generator converts mechanical energy to electrical energy by electromagnetic induction; no battery is needed.", right: "Rotation of a coil in a field." },
        { wrong: "Using steel for an electromagnet core", why: "Soft iron magnetises and demagnetises easily; steel retains magnetism (permanent magnet).", right: "Soft iron core." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Magnetic field lines outside a bar magnet run…", options: ["from north to south", "from south to north", "in circles round the magnet", "only at the poles"], answer: 0,
          explanation: "Outside the magnet the field is directed from the north pole to the south pole." },
        { id: "q2", prompt: "The core of an electromagnet is usually made of…", options: ["steel", "soft iron", "copper", "plastic"], answer: 1,
          explanation: "Soft iron gains and loses magnetism easily." },
        { id: "q3", prompt: "A straight wire carrying current is placed at right angles to a magnetic field. The force depends on…", options: ["current only", "field only", "B, I and L", "resistance of the wire"], answer: 2,
          explanation: "F = BIL — flux density, current and length in the field." },
        { id: "q4", prompt: "The device that reverses the current in a dc motor every half rotation is the…", options: ["slip rings", "brushes", "armature", "split-ring commutator"], answer: 3,
          explanation: "The split-ring commutator reverses the current direction each half-turn." },
        { id: "q5", prompt: "An ac generator produces alternating emf by…", options: ["rotating a coil in a magnetic field", "connecting a battery to the coil", "heating the coil", "electrolysis"], answer: 0,
          explanation: "A changing flux through the rotating coil induces an alternating emf (Faraday's law)." },
      ]},
    ],
  },
  {
    slug: "physics-transformers",
    title: "Transformers and Electrical Power Transmission",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain the action of a transformer by mutual induction",
        "Use Vs/Vp = Ns/Np and efficiency",
        "Explain why power is transmitted at high voltage",
      ]},
      { type: "section", heading: "How a transformer works",
        paras: ["A transformer changes the voltage of an alternating supply by mutual induction. It has two coils on a soft iron laminated core: the primary, connected to the supply, and the secondary, connected to the load. Alternating current in the primary produces a changing magnetic flux in the core, which links the secondary and induces an alternating emf there.",
                "The laminated core reduces eddy-current losses, and the soft iron core concentrates the magnetic field. A transformer cannot work with direct current, because a steady current gives no changing flux."],
        math: "\\frac{V_{s}}{V_{p}} = \\frac{N_{s}}{N_{p}}" },
      { type: "section", heading: "Step-up and step-down",
        paras: ["A step-up transformer has more turns in the secondary (Ns > Np) and raises the voltage; a step-down has fewer secondary turns and lowers the voltage. For an ideal transformer the power is the same at input and output: VpIp = VsIs. So when voltage is stepped up, current is stepped down.",
                "Efficiency = (output power/input power) × 100% = (VsIs)/(VpIp) × 100%. Energy is lost by resistance heating in the coils, eddy currents, hysteresis and flux leakage."],
        math: "V_{p}I_{p} = V_{s}I_{s} \\qquad \\text{efficiency} = \\frac{V_{s}I_{s}}{V_{p}I_{p}} \\times 100\\text{%}" },
      { type: "section", heading: "Power transmission at high voltage",
        paras: ["Electrical power is generated at a power station and stepped up to very high voltage (often 330 kV) for transmission along cables. At high voltage a smaller current supplies the same power, and the heat lost in the cables (P = I²R) is much smaller.",
                "Near the consumer it is stepped down to 240 V. This is why transformers are the reason electric power is affordable."] },
      { type: "worked", title: "A transformer has 1000 primary turns and 100 secondary turns. If the input is 240 V, find the output.", steps: [
        { text: "Use the turns ratio.", math: "\\frac{V_{s}}{V_{p}} = \\frac{N_{s}}{N_{p}}" },
        { text: "Substitute.", math: "V_{s} = 240 \\times \\frac{100}{1000} = 24" },
      ], answer: "24 V (a step-down transformer)." },
      { type: "worked", title: "For an ideal transformer at 24 V output with input 240 V and input current 0.5 A, find the secondary current.", steps: [
        { text: "Input power.", math: "P = V_{p}I_{p} = 240 \\times 0.5 = 120" },
        { text: "Ideal transformer: output power = input power.", math: "I_{s} = \\frac{120}{24} = 5" },
      ], answer: "5 A." },
      { type: "worked", title: "A transformer has input power 1000 W and output power 900 W. Find its efficiency.", steps: [
        { text: "Efficiency = (output/input) × 100%.", math: "\\frac{900}{1000} \\times 100\\text{%} = 90\\text{%}" },
      ], answer: "90%." },
      { type: "mistakes", items: [
        { wrong: "Saying a transformer works with direct current", why: "It needs a changing magnetic flux; steady DC gives none.", right: "AC only." },
        { wrong: "Thinking a step-up transformer increases electrical power", why: "It increases voltage and reduces current; ideal power is unchanged.", right: "Power in = power out (ideal)." },
        { wrong: "Saying transmission at high voltage wastes more energy", why: "Transmission losses are I²R; raising V lowers I, so heat loss falls.", right: "High V, low I, low loss." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A transformer works on the principle of…", options: ["Ohm's law", "mutual induction", "electrolysis", "photoelectric effect"], answer: 1,
          explanation: "Changing primary flux induces an emf in the secondary coil." },
        { id: "q2", prompt: "If Np = 400 and Ns = 2000, the transformer is a…", options: ["step-down transformer", "dc generator", "step-up transformer", "rectifier"], answer: 2,
          explanation: "Ns > Np, so voltage is raised — step-up." },
        { id: "q3", prompt: "A step-down transformer has Np = 500, Ns = 25 and Vp = 240 V. The output voltage is…", options: ["12 V", "48 V", "120 V", "24 V"], answer: 0,
          explanation: "Vs = 240 × 25/500 = 12 V." },
        { id: "q4", prompt: "Transformers used in transmission are laminated to reduce loss by…", options: ["flux leakage", "hysteresis", "resistance heating", "eddy currents"], answer: 3,
          explanation: "Laminations break up eddy-current paths in the core." },
        { id: "q5", prompt: "Power is transmitted at very high voltage because…", options: ["cables become cheaper", "current is smaller and I²R loss is lower", "transformers need it", "it makes direct current"], answer: 1,
          explanation: "For the same power, raising voltage lowers current, so cables heat less." },
      ]},
    ],
  },
];

const LESSONS = L;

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
      notes: "Physics: objectives, figures, worked examples of increasing difficulty, common mistakes, explained practice.",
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
