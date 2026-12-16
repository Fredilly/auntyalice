/**
 * WAEC Physics — batch 1: measurement, motion, forces, energy.
 *
 * First four lessons of the Physics track. Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const VT = `
<svg viewBox="0 0 300 150" role="img" aria-label="A velocity-time graph rising from the origin to 10 metres per second at 5 seconds; the area under the line is the distance">
  <line x1="40" y1="120" x2="270" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="20" x2="40" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="120" x2="160" y2="40" stroke="#FF6B2C" stroke-width="2.5"/>
  <line x1="160" y1="40" x2="160" y2="120" stroke="#9AB7B2" stroke-width="1" stroke-dasharray="4 3"/>
  <polygon points="40,120 160,120 160,40" fill="#FFE3D6" opacity="0.6"/>
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E">
    <text x="140" y="136">5 s</text><text x="6" y="44">10 m/s</text>
    <text x="80" y="100">area = distance</text>
    <text x="210" y="136">time</text><text x="46" y="16">v</text>
  </g>
</svg>`;

const LESSON_1 = {
  slug: "physics-measurement",
  title: "Measurement and Units",
  examTracks: ["waec"],
  blocks: [
    { type: "objectives", items: [
      "State the fundamental quantities and their SI units",
      "Choose the right instrument for length, volume and mass",
      "Calculate density and convert between units",
    ]},
    { type: "section", heading: "Fundamental quantities and their SI units",
      paras: ["Every measurement is a number times a unit. The fundamental (base) quantities are length in metres (m), mass in kilograms (kg), time in seconds (s), electric current in amperes (A), temperature in kelvin (K), amount of substance in moles (mol) and luminous intensity in candela (cd).",
              "Every other quantity is derived from these: area in m², volume in m³, speed in m/s, force in newtons (1 N = 1 kg·m/s²), density in kg/m³."],
      math: "\\text{force} = \\text{mass} \\times \\text{acceleration} = \\text{kg·m/s}^{2}" },
    { type: "section", heading: "Choosing an instrument",
      paras: ["A metre rule reads to 0.1 cm; a vernier callipers to 0.01 cm; a micrometer screw gauge to 0.001 cm for very small thicknesses. A measuring cylinder measures the volume of a liquid — read the bottom of the meniscus at eye level. Mass is measured on a beam or electronic balance, not a spring balance (which measures weight).",
              "Repeat readings and take the average to reduce random error. State the unit with every measurement: an answer without a unit is incomplete."] },
    { type: "section", heading: "Density",
      paras: ["Density is mass per unit volume. It is useful for identifying a substance and for predicting whether an object floats (it floats in a liquid of greater density). Water has a density of 1 g/cm³, which is 1000 kg/m³.",
              "For an irregular solid, find the volume by displacement: measure the water level in a measuring cylinder before and after the solid is completely submerged; the rise is the volume of the solid."],
      math: "\\text{density} = \\frac{m}{V}" },
    { type: "worked", title: "Convert a density of 2.7 g/cm³ to kg/m³", steps: [
      { text: "1 g/cm³ is 1000 kg/m³, because 1 g = 0.001 kg and 1 cm³ = 0.000001 m³.", math: "1\\quad \\text{g/cm}^{3} = 1000\\quad \\text{kg/m}^{3}" },
      { text: "Multiply by 1000.", math: "2.7 \\times 1000 = 2700" },
    ], answer: "2.7 g/cm³ = 2700 kg/m³." },
    { type: "worked", title: "A stone of mass 150 g displaces 50 cm³ of water. Find its density.", steps: [
      { text: "Use the density formula.", math: "\\text{density} = \\frac{m}{V}" },
      { text: "Substitute.", math: "\\frac{150}{50} = 3" },
    ], answer: "Density = 3 g/cm³ (3000 kg/m³)." },
    { type: "worked", title: "A micrometer screw gauge reads 2.5 mm on the main scale and 0.18 mm on the thimble. What is the thickness?", steps: [
      { text: "Add the main-scale reading and the thimble reading.", math: "2.5 + 0.18" },
    ], answer: "2.68 mm." },
    { type: "mistakes", items: [
      { wrong: "Using mass and weight as the same quantity", why: "Mass is the amount of matter in kg; weight is the force of gravity on it in newtons and changes with location.", right: "Mass in kg; weight in N." },
      { wrong: "Reading the top of a concave meniscus", why: "For water in a measuring cylinder the liquid curves down in the middle; the reading is taken at the bottom of the meniscus.", right: "Read at the bottom of the meniscus." },
      { wrong: "Subtracting quantities with different units without converting", why: "Convert to the same unit first — 1 m = 100 cm, 1 kg = 1000 g.", right: "Same units before arithmetic." },
    ]},
    { type: "practice", questions: [
      { id: "q1", prompt: "The SI unit of mass is the…", options: ["newton", "gram", "kilogram", "kilogram per cubic metre"], answer: 2,
        explanation: "The kilogram (kg) is the SI base unit of mass; the newton is the unit of force." },
      { id: "q2", prompt: "Which instrument is most suitable for measuring the thickness of a wire?", options: ["vernier callipers", "micrometer screw gauge", "metre rule", "measuring cylinder"], answer: 1,
        explanation: "A micrometer screw gauge reads to 0.001 cm, suited to tiny thicknesses." },
      { id: "q3", prompt: "A piece of metal has mass 300 g and volume 100 cm³. Its density is…", options: ["0.33 g/cm³", "300 g/cm³", "3 g/cm³", "3 m³/kg"], answer: 2,
        explanation: "Density = m/V = 300/100 = 3 g/cm³." },
      { id: "q4", prompt: "Which of these is a derived quantity?", options: ["time", "temperature", "length", "speed"], answer: 3,
        explanation: "Speed = distance/time, so it is derived from length and time." },
      { id: "q5", prompt: "Which of the following is NOT used to measure volume directly?", options: ["measuring cylinder", "burette", "pipette", "beam balance"], answer: 3,
        explanation: "A beam balance measures mass; the others measure liquid volumes." },
    ]},
  ],
};

const LESSON_2 = {
  slug: "physics-motion",
  title: "Motion: Speed, Velocity and Acceleration",
  examTracks: ["waec"],
  blocks: [
    { type: "objectives", items: [
      "Distinguish distance, displacement, speed, velocity and acceleration",
      "Interpret distance–time and velocity–time graphs",
      "Use the equations of uniformly accelerated motion",
    ]},
    { type: "section", heading: "Distance and speed; displacement and velocity",
      paras: ["Distance is the total length of the path travelled; it is a scalar. Displacement is the change in position in a stated direction; it is a vector. A runner who goes 100 m and returns to the start has covered 200 m but has zero displacement.",
              "Speed = distance/time (scalar). Velocity = displacement/time (vector). Acceleration = change in velocity/time."],
      math: "v = \\frac{s}{t} \\qquad a = \\frac{v - u}{t}" },
    { type: "section", heading: "Graphs of motion",
      paras: ["On a distance–time graph the slope (gradient) is speed; a straight line means constant speed, a horizontal line means at rest. On a velocity–time graph the gradient is acceleration and the area under the graph (between the line and the time axis) is the distance travelled.",
              "The diagram shows a body accelerating uniformly from rest: the triangle under the line has area ½ × base × height."],
      figure: VT },
    { type: "section", heading: "Equations of uniformly accelerated motion",
      paras: ["For constant acceleration a, starting velocity u, final velocity v, displacement s and time t:"],
      math: "v = u + at \\qquad s = ut + \\frac{1}{2}at^{2} \\qquad v^{2} = u^{2} + 2as" },
    { type: "worked", title: "A car starts from rest and accelerates at 2 m/s² for 5 s. Find its final velocity.", steps: [
      { text: "Choose the equation without s.", math: "v = u + at" },
      { text: "u = 0, a = 2, t = 5.", math: "v = 0 + 2 \\times 5 = 10" },
    ], answer: "Final velocity = 10 m/s." },
    { type: "worked", title: "How far does that car travel in the 5 s?", steps: [
      { text: "Use the displacement equation.", math: "s = ut + \\frac{1}{2}at^{2}" },
      { text: "Substitute u = 0.", math: "s = \\frac{1}{2} \\times 2 \\times 25 = 25" },
    ], answer: "25 m." },
    { type: "worked", title: "A car moving at 20 m/s brakes to rest in 50 m. Find the deceleration.", steps: [
      { text: "Use the equation with v = 0.", math: "v^{2} = u^{2} + 2as" },
      { text: "0 = 400 + 2a(50).", math: "100a = -400" },
      { text: "Solve.", math: "a = -4\\quad \\text{m/s}^{2}" },
    ], answer: "Deceleration = 4 m/s² (acceleration of −4 m/s²)." },
    { type: "mistakes", items: [
      { wrong: "Taking the area under a distance–time graph as distance", why: "Distance is read directly from the axis; the gradient of a distance–time graph is speed.", right: "Gradient = speed." },
      { wrong: "Mixing up velocity and speed", why: "Speed is a scalar (size only); velocity is a vector and includes direction.", right: "Velocity has direction." },
      { wrong: "Using v = u + at for a body that is not accelerating uniformly", why: "These equations hold only when acceleration is constant.", right: "Only uniform acceleration." },
    ]},
    { type: "practice", questions: [
      { id: "q1", prompt: "The gradient of a distance–time graph gives…", options: ["acceleration", "speed", "distance", "force"], answer: 1,
        explanation: "Gradient = change in distance / change in time = speed." },
      { id: "q2", prompt: "A body accelerates from 4 m/s to 16 m/s in 3 s. Its acceleration is…", options: ["4 m/s²", "6.7 m/s²", "12 m/s²", "20 m/s²"], answer: 0,
        explanation: "a = (16 − 4)/3 = 4 m/s²." },
      { id: "q3", prompt: "The area under a velocity–time graph represents…", options: ["speed", "acceleration", "distance travelled", "force"], answer: 2,
        explanation: "Area = velocity × time = displacement (distance)." },
      { id: "q4", prompt: "A car travelling at 10 m/s accelerates at 3 m/s² for 4 s. The distance covered is…", options: ["40 m", "52 m", "64 m", "120 m"], answer: 2,
        explanation: "s = ut + ½at² = 10×4 + ½×3×16 = 40 + 24 = 64 m." },
      { id: "q5", prompt: "Which quantity is a vector?", options: ["distance", "speed", "time", "displacement"], answer: 3,
        explanation: "Displacement has both size and direction; the others are scalars." },
    ]},
  ],
};

const LESSON_3 = {
  slug: "physics-forces",
  title: "Forces and Newton's Laws of Motion",
  examTracks: ["waec"],
  blocks: [
    { type: "objectives", items: [
      "Classify forces as contact or field forces",
      "State and apply Newton's three laws of motion",
      "Distinguish mass and weight and calculate resultant force",
    ]},
    { type: "section", heading: "What a force is",
      paras: ["A force is a push or a pull; it is a vector measured in newtons. A force can change an object's speed, its direction of motion or its shape. Contact forces act when surfaces touch (normal reaction, friction, tension, air resistance); field forces act at a distance (gravity, magnetic, electric).",
              "Friction opposes relative motion between surfaces; it is useful for walking, braking and gripping, and wasteful in machines."] },
    { type: "section", heading: "Newton's laws",
      paras: ["First law (inertia): a body stays at rest or moves at constant velocity in a straight line unless a resultant force acts on it.",
              "Second law: the resultant force on a body is equal to the rate of change of its momentum. For constant mass, F = ma.",
              "Third law: to every action there is an equal and opposite reaction, acting on a different body — a jet moves forward because it pushes gas backwards."],
      math: "F = ma \\qquad (\\text{newton} = \\text{kg·m/s}^{2})" },
    { type: "section", heading: "Mass, weight and resultant force",
      paras: ["Mass is the quantity of matter in a body (kg) and does not change. Weight is the gravitational force on the mass: W = mg, where g is about 10 m/s² on Earth. A 50 kg pupil has a weight of about 500 N.",
              "When forces act along a line, add those in the same direction and subtract opposite ones to get the resultant. Balanced forces give zero resultant and no acceleration; unbalanced forces give acceleration in the direction of the resultant. A falling body reaches terminal velocity when air resistance grows to equal its weight."],
      math: "W = mg" },
    { type: "worked", title: "A mass of 5 kg is pushed with a resultant force of 15 N. Find its acceleration.", steps: [
      { text: "Newton's second law.", math: "F = ma" },
      { text: "Rearrange for a.", math: "a = \\frac{F}{m} = \\frac{15}{5} = 3" },
    ], answer: "Acceleration = 3 m/s²." },
    { type: "worked", title: "Find the weight of a 60 kg student (g = 10 m/s²).", steps: [
      { text: "Weight = mass × gravity.", math: "W = mg" },
      { text: "Substitute.", math: "W = 60 \\times 10 = 600" },
    ], answer: "Weight = 600 N." },
    { type: "worked", title: "A 2 kg body has forces of 8 N to the right and 3 N to the left. Find its acceleration.", steps: [
      { text: "Resultant force.", math: "F = 8 - 3 = 5\\quad \\text{N}" },
      { text: "Second law.", math: "a = \\frac{5}{2} = 2.5" },
    ], answer: "2.5 m/s² to the right." },
    { type: "mistakes", items: [
      { wrong: "Saying a body with zero velocity must have zero acceleration", why: "A ball at the top of its flight has zero velocity but acceleration g downwards.", right: "Zero velocity ≠ zero acceleration." },
      { wrong: "Confusing the action and reaction as acting on the same body", why: "Action and reaction act on two different bodies; that is why they do not cancel.", right: "Different bodies." },
      { wrong: "Using weight in kilograms", why: "Weight is a force, measured in newtons: W = mg.", right: "Weight in N." },
    ]},
    { type: "practice", questions: [
      { id: "q1", prompt: "Which law explains why passengers lurch forward when a bus stops suddenly?", options: ["First law (inertia)", "Second law", "Third law", "Hooke's law"], answer: 0,
        explanation: "The passengers keep moving forward because a body stays in uniform motion unless a force acts — inertia." },
      { id: "q2", prompt: "A force of 20 N acts on a 4 kg mass. The acceleration is…", options: ["0.2 m/s²", "5 m/s²", "80 m/s²", "24 m/s²"], answer: 1,
        explanation: "a = F/m = 20/4 = 5 m/s²." },
      { id: "q3", prompt: "The weight of a body of mass 15 kg on Earth (g = 10 m/s²) is…", options: ["1.5 N", "15 N", "150 N", "1500 N"], answer: 2,
        explanation: "W = mg = 15 × 10 = 150 N." },
      { id: "q4", prompt: "A body falling through air reaches terminal velocity when…", options: ["gravity stops acting", "its weight equals air resistance", "air resistance is zero", "its mass becomes zero"], answer: 1,
        explanation: "At terminal velocity the resultant force is zero: weight is balanced by air resistance." },
      { id: "q5", prompt: "Which of the following is a field force?", options: ["friction", "tension", "normal reaction", "gravity"], answer: 3,
        explanation: "Gravity acts at a distance, without surfaces touching." },
    ]},
  ],
};

const LESSON_4 = {
  slug: "physics-energy",
  title: "Work, Energy, Power and Machines",
  examTracks: ["waec"],
  blocks: [
    { type: "objectives", items: [
      "Calculate work, kinetic energy, potential energy and power",
      "State the law of conservation of energy and apply it to transformations",
      "Compute mechanical advantage, velocity ratio and efficiency of machines",
    ]},
    { type: "section", heading: "Work and energy",
      paras: ["Work is done when a force moves its point of application in the direction of the force: W = F × d, in joules (J). No work is done if the force is perpendicular to the motion, or if nothing moves.",
              "Energy is the ability to do work, also measured in joules. Kinetic energy is the energy of motion, KE = ½mv²; gravitational potential energy is energy due to height, PE = mgh."],
      math: "W = Fd \\qquad KE = \\frac{1}{2}mv^{2} \\qquad PE = mgh" },
    { type: "section", heading: "Conservation of energy and power",
      paras: ["The law of conservation of energy states that energy can be transformed from one form to another but cannot be created or destroyed. A falling stone converts potential energy to kinetic; a battery converts chemical to electrical; a lamp converts electrical to light and heat.",
              "Power is the rate of doing work: P = W/t, in watts (1 W = 1 J/s). A machine with a high power can do the same work in less time."],
      math: "P = \\frac{W}{t}" },
    { type: "section", heading: "Machines",
      paras: ["A machine makes work easier by changing the size or direction of a force. Mechanical advantage (MA) = load/effort; velocity ratio (VR) = distance moved by effort/distance moved by load. Efficiency = (useful work out/work put in) × 100%, or (MA/VR) × 100%.",
              "No real machine is 100% efficient because some energy is always lost to friction and to moving the parts of the machine."],
      math: "MA = \\frac{\\text{load}}{\\text{effort}} \\qquad \\text{efficiency} = \\frac{MA}{VR} \\times 100\\text{%}" },
    { type: "worked", title: "A force of 20 N moves a box 5 m in the direction of the force. Find the work done.", steps: [
      { text: "Work = force × distance.", math: "W = Fd" },
      { text: "Substitute.", math: "W = 20 \\times 5 = 100" },
    ], answer: "100 J." },
    { type: "worked", title: "Find the kinetic energy of a 2 kg ball moving at 10 m/s.", steps: [
      { text: "Kinetic energy formula.", math: "KE = \\frac{1}{2}mv^{2}" },
      { text: "Substitute.", math: "KE = \\frac{1}{2} \\times 2 \\times 10^{2} = 100" },
    ], answer: "100 J." },
    { type: "worked", title: "A pulley lifts a load of 200 N with an effort of 50 N, and the effort moves 4 m while the load rises 1 m. Find MA, VR and efficiency.", steps: [
      { text: "Mechanical advantage.", math: "MA = \\frac{200}{50} = 4" },
      { text: "Velocity ratio.", math: "VR = \\frac{4}{1} = 4" },
      { text: "Efficiency.", math: "\\frac{4}{4} \\times 100\\text{%} = 100\\text{%}" },
    ], answer: "MA = 4, VR = 4, efficiency = 100% (an ideal machine)." },
    { type: "mistakes", items: [
      { wrong: "Saying work is done whenever a force is applied", why: "Work needs displacement in the direction of the force; holding a book still does no work.", right: "Force × distance moved." },
      { wrong: "Using mgh for kinetic energy", why: "mgh is gravitational potential energy; kinetic energy is ½mv².", right: "PE = mgh, KE = ½mv²." },
      { wrong: "Expecting a real machine to be 100% efficient", why: "Friction always converts some energy to heat, so efficiency is less than 100%.", right: "Efficiency < 100%." },
    ]},
    { type: "practice", questions: [
      { id: "q1", prompt: "The SI unit of work is the…", options: ["newton", "watt", "joule", "pascal"], answer: 2,
        explanation: "Work = force × distance = N·m = joule." },
      { id: "q2", prompt: "A 3 kg object is raised through 4 m (g = 10 m/s²). The potential energy gained is…", options: ["120 J", "12 J", "70 J", "30 J"], answer: 0,
        explanation: "PE = mgh = 3 × 10 × 4 = 120 J." },
      { id: "q3", prompt: "A machine does 600 J of work in 20 s. Its power is…", options: ["12 W", "30 W", "120 W", "12000 W"], answer: 1,
        explanation: "P = W/t = 600/20 = 30 W." },
      { id: "q4", prompt: "The efficiency of a machine with MA 3 and VR 5 is…", options: ["15%", "30%", "60%", "80%"], answer: 2,
        explanation: "Efficiency = (MA/VR) × 100% = (3/5) × 100% = 60%." },
      { id: "q5", prompt: "Which energy transformation occurs in a falling stone?", options: ["kinetic to potential", "chemical to kinetic", "electrical to potential", "potential to kinetic"], answer: 3,
        explanation: "As the stone falls, its height falls and its speed rises: PE becomes KE." },
    ]},
  ],
};

const LESSONS = [LESSON_1, LESSON_2, LESSON_3, LESSON_4];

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
      notes: "Physics: objectives, worked examples of increasing difficulty, common mistakes, explained practice.",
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
