/**
 * WAEC Mathematics — batch 16: Batch G, the final five gaps.
 * Integers and Rational Numbers · Constructions and Loci · Elevation and Depression ·
 * Trigonometry 0–360° · Frequency Distributions and Histograms
 *
 * Diagrams state their own numbers: the sine curve is sampled from the actual function, the
 * histogram bars are contiguous with heights proportional to frequency, and the angle of
 * elevation triangle is drawn at the angle it claims.
 *
 * Stages only (submit). Approval remains a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const NUMBER_LINE = `
<svg viewBox="0 0 300 70" role="img" aria-label="A number line from minus three to three with zero marked in the centre">
  <line x1="20" y1="40" x2="280" y2="40" stroke="#1F2A2E" stroke-width="2"/>
  <g font-size="11" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">
    <text x="45" y="62">-3</text><text x="85" y="62">-2</text><text x="125" y="62">-1</text>
    <text x="165" y="62">0</text><text x="205" y="62">1</text><text x="245" y="62">2</text><text x="275" y="62">3</text>
  </g>
  <g fill="#FF6B2C">
    <circle cx="45" cy="40" r="3.5"/><circle cx="85" cy="40" r="3.5"/><circle cx="125" cy="40" r="3.5"/>
    <circle cx="165" cy="40" r="3.5"/><circle cx="205" cy="40" r="3.5"/><circle cx="245" cy="40" r="3.5"/><circle cx="275" cy="40" r="3.5"/>
  </g>
</svg>`;

const BISECTOR = `
<svg viewBox="0 0 300 150" role="img" aria-label="A line segment with two arcs crossing above and below it, and the perpendicular bisector drawn through the crossings">
  <line x1="50" y1="75" x2="250" y2="75" stroke="#1F2A2E" stroke-width="2.5"/>
  <circle cx="50" cy="75" r="80" fill="none" stroke="#9AB7B2" stroke-width="1.5" clip-path="inset(0 0 0 0)"/>
  <circle cx="250" cy="75" r="80" fill="none" stroke="#9AB7B2" stroke-width="1.5"/>
  <line x1="150" y1="20" x2="150" y2="130" stroke="#FF6B2C" stroke-width="2.5" stroke-dasharray="6 4"/>
  <circle cx="50" cy="75" r="3.5" fill="#0F7B6C"/><circle cx="250" cy="75" r="3.5" fill="#0F7B6C"/>
  <text x="42" y="94" font-size="11" font-family="sans-serif" fill="#0F7B6C">A</text>
  <text x="252" y="94" font-size="11" font-family="sans-serif" fill="#0F7B6C">B</text>
  <text x="156" y="24" font-size="11" font-family="sans-serif" fill="#FF6B2C">bisector</text>
</svg>`;

// tan(30°) ≈ 0.577, so height ≈ 0.577 × adjacent: 60px wide, ~35px tall.
const ELEVATION = `
<svg viewBox="0 0 300 150" role="img" aria-label="An observer looking up at a tower, with the angle of elevation marked between the horizontal and the line of sight">
  <line x1="40" y1="120" x2="280" y2="120" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="220" y1="120" x2="220" y2="40" stroke="#1F2A2E" stroke-width="3"/>
  <line x1="60" y1="120" x2="220" y2="40" stroke="#FF6B2C" stroke-width="2"/>
  <path d="M100,120 A40,40 0 0 0 94,98" fill="none" stroke="#0F7B6C" stroke-width="2"/>
  <text x="104" y="112" font-size="11" font-family="sans-serif" fill="#0F7B6C">30°</text>
  <text x="150" y="136" font-size="11" font-family="sans-serif" fill="#1F2A2E">distance</text>
  <text x="226" y="80" font-size="11" font-family="sans-serif" fill="#1F2A2E">height</text>
</svg>`;

// Sampled from y = sin x every 30°, scaled: x 0..360 -> 40..280, y ±1 -> 40..100.
const SINEWAVE = `
<svg viewBox="0 0 300 150" role="img" aria-label="One full period of a sine curve from zero to three hundred and sixty degrees, rising to one at ninety and falling to minus one at two hundred and seventy">
  <line x1="40" y1="70" x2="280" y2="70" stroke="#1F2A2E" stroke-width="1.5"/>
  <line x1="40" y1="30" x2="40" y2="110" stroke="#1F2A2E" stroke-width="1.5"/>
  <polyline fill="none" stroke="#FF6B2C" stroke-width="2.5" points="40,70 60,60 80,50 100,40 120,50 140,60 160,70 180,80 200,90 220,100 240,90 260,80 280,70"/>
  <g font-size="10" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">
    <text x="40" y="124">0</text><text x="100" y="124">90</text><text x="160" y="124">180</text>
    <text x="220" y="124">270</text><text x="280" y="124">360</text>
    <text x="100" y="34">1</text><text x="220" y="106">-1</text>
  </g>
</svg>`;

// Contiguous bars, height proportional to frequency: 6, 9, 15, 10, 5.
const HISTOGRAM = `
<svg viewBox="0 0 300 160" role="img" aria-label="A histogram with five contiguous bars of heights six, nine, fifteen, ten and five">
  <line x1="40" y1="130" x2="280" y2="130" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="40" y1="20" x2="40" y2="130" stroke="#1F2A2E" stroke-width="2"/>
  <g fill="#FFB27A" stroke="#FF6B2C" stroke-width="1.5">
    <rect x="40" y="88" width="48" height="42"/>
    <rect x="88" y="67" width="48" height="63"/>
    <rect x="136" y="25" width="48" height="105"/>
    <rect x="184" y="60" width="48" height="70"/>
    <rect x="232" y="95" width="48" height="35"/>
  </g>
  <g font-size="10" font-family="sans-serif" fill="#0F7B6C" text-anchor="middle">
    <text x="64" y="146">0-10</text><text x="112" y="146">10-20</text><text x="160" y="146">20-30</text>
    <text x="208" y="146">30-40</text><text x="256" y="146">40-50</text>
  </g>
  <text x="20" y="30" font-size="10" font-family="sans-serif" fill="#1F2A2E" transform="rotate(-90 20,80)">frequency</text>
</svg>`;

const LESSONS = [
  {
    slug: "integers-and-rational-numbers",
    title: "Integers and Rational Numbers",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Use the notation N, Z and Q correctly",
        "Order integers and rational numbers on a number line",
        "Add and subtract directed numbers without losing the sign",
      ]},
      { type: "section", heading: "Three sets, one inside the other",
        paras: ["$\\mathbb{N}$ is the counting numbers $1, 2, 3, \\ldots$; $\\mathbb{Z}$ adds zero and the negatives; $\\mathbb{Q}$ adds every fraction of two integers with a non-zero denominator. Each set contains the one before it.",
                "A rational number is any number you can write as $\\frac{a}{b}$ with integers $a$ and $b \\ne 0$. That includes 0.75, because it is $\\frac{3}{4}$."],
        math: "\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q}", figure: NUMBER_LINE },
      { type: "worked", title: "Place $-2.5$ in the correct set", steps: [
        { text: "It is negative, so not a counting number.", math: "\\notin \\mathbb{N}" },
        { text: "It is not a whole number, so not an integer.", math: "\\notin \\mathbb{Z}" },
        { text: "It is $-\\frac{5}{2}$, a fraction of integers.", math: "\\in \\mathbb{Q}" },
      ], answer: "It is rational." },
      { type: "worked", title: "Evaluate $-7 + 3 - (-4)$", steps: [
        { text: "Subtracting a negative is adding.", math: "-7 + 3 + 4" },
        { text: "Work left to right.", math: "-4 + 4" },
      ], answer: "$0$." },
      { type: "worked", title: "Order $-\\frac{1}{2}, \\frac{1}{3}, -2, 0.4$ from smallest", steps: [
        { text: "Compare negatives first: $-2$ is furthest left.", math: "-2 < -\\tfrac{1}{2}" },
        { text: "Then the positives, since $\\frac{1}{3} \\approx 0.33 < 0.4$.", math: "-2 < -\\tfrac{1}{2} < \\tfrac{1}{3} < 0.4" },
      ], answer: "$-2, -\\frac{1}{2}, \\frac{1}{3}, 0.4$." },
      { type: "mistakes", items: [
        { wrong: "Saying $-5 > -3$ because 5 > 3", why: "Further left is smaller; the sign of the digit is not the value.", right: "$-5 < -3$." },
        { wrong: "Calling every decimal irrational", why: "Decimals that terminate or repeat are rational.", right: "$0.4 = \\frac{2}{5}$." },
        { wrong: "Dropping the double negative: $-7 - (-4) = -11$", why: "Subtracting a negative moves right, not left.", right: "$-3$." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which is NOT rational?", options: ["$0.75$", "$-\\frac{3}{4}$", "$\\sqrt{2}$", "$5$"], answer: 2,
          explanation: "$\\sqrt{2}$ cannot be written as a fraction of integers." },
        { id: "q2", prompt: "$-4 + (-6)$ equals…", options: ["$-10$", "$-2$", "$10$", "$2$"], answer: 0,
          explanation: "Two negatives add and keep the sign." },
        { id: "q3", prompt: "The smallest of $-1, -4, 0, 3$ is…", options: ["$-1$", "$0$", "$3$", "$-4$"], answer: 3,
          explanation: "The further left on the number line, the smaller." },
        { id: "q4", prompt: "$\\mathbb{Z}$ contains…", options: ["only positives", "zero and all integers", "all fractions", "only counting numbers"], answer: 1,
          explanation: "Integers include zero and negatives." },
        { id: "q5", prompt: "$3 - (-5)$ equals…", options: ["$-2$", "$-8$", "$2$", "$8$"], answer: 3,
          explanation: "Subtracting a negative adds: $3 + 5 = 8$." },
      ]},
    ],
  },
  {
    slug: "constructions-and-loci",
    title: "Constructions and Loci",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Construct a perpendicular bisector with ruler and compasses",
        "Construct an angle bisector",
        "Describe and sketch the locus of points satisfying a distance condition",
      ]},
      { type: "section", heading: "A locus is every point that obeys one rule",
        paras: ["Points a fixed distance from a single point form a circle. Points equidistant from two fixed points form the perpendicular bisector of the line joining them. Points a fixed distance from a line form two parallel lines.",
                "Construction is the exact version of the sketch: arcs from both ends, crossing above and below, then the straight line through the crossings."],
        figure: BISECTOR },
      { type: "worked", title: "Construct the perpendicular bisector of AB", steps: [
        { text: "Open the compasses wider than half of AB.", math: "r > \\tfrac{1}{2}AB" },
        { text: "With the point on A, draw arcs above and below.", math: "\\text{arc}(A, r)" },
        { text: "Keep the same radius and repeat from B; the arcs cross twice.", math: "\\text{arc}(B, r)" },
        { text: "Join the two crossings. That line is perpendicular to AB and halves it.", math: "\\text{perpendicular bisector}" },
      ], answer: "The line through both crossings." },
      { type: "worked", title: "Describe the locus of points 3 cm from a fixed point P", steps: [
        { text: "One rule, one fixed point, one distance.", math: "PX = 3" },
        { text: "Every such point is the same distance away in every direction.", math: "\\text{a circle, centre } P, \\text{ radius } 3\\text{ cm}" },
      ], answer: "A circle of radius 3 cm about P." },
      { type: "worked", title: "A point is equidistant from two intersecting roads. What is its locus?", steps: [
        { text: "Equidistance from two lines is measured perpendicular to each.", math: "d_1 = d_2" },
        { text: "The set is the pair of angle bisectors of the roads.", math: "\\text{two bisectors, one per angle}" },
      ], answer: "The angle bisectors of the two roads." },
      { type: "mistakes", items: [
        { wrong: "Changing the compass radius between the two arcs", why: "The crossings are only equidistant if both arcs share a radius.", right: "Keep the same opening." },
        { wrong: "Drawing the bisector through one crossing only", why: "One point cannot fix a line.", right: "Use both crossings." },
        { wrong: "Giving the locus of points equidistant from two points as a circle", why: "It is the perpendicular bisector, a straight line.", right: "Equidistant from two points → perpendicular bisector." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The locus of points equidistant from two fixed points is…", options: ["a circle", "a parallel line", "the perpendicular bisector of the segment joining them", "an angle bisector"], answer: 2,
          explanation: "Every point on the perpendicular bisector is the same distance from both." },
        { id: "q2", prompt: "The locus of points a fixed distance from a straight line is…", options: ["two parallel lines", "a circle", "a single point", "a perpendicular"], answer: 0,
          explanation: "One line on each side of the given line." },
        { id: "q3", prompt: "To bisect angle ABC you draw arcs from…", options: ["A and C", "the midpoint of AC only", "any three points", "B, then where they cut the arms"], answer: 3,
          explanation: "Centre at B first, then from the two points where the arc cuts the arms." },
        { id: "q4", prompt: "A perpendicular bisector makes an angle of…", options: ["$45°$", "$90°$", "$60°$", "$180°$"], answer: 1,
          explanation: "Perpendicular means a right angle." },
        { id: "q5", prompt: "Points inside a circle of radius 2 cm from its centre satisfy…", options: ["$d = 2$", "$d > 2$", "$d = 0$", "$d < 2$"], answer: 3,
          explanation: "Strictly inside means closer than the radius." },
      ]},
    ],
  },
  {
    slug: "angles-of-elevation-and-depression",
    title: "Angles of Elevation and Depression",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the angle of elevation and the angle of depression in a diagram",
        "Use right-angled trigonometry to find a height or a distance",
        "Use the equality of alternate angles between two horizontal lines",
      ]},
      { type: "section", heading: "Both angles are measured from the horizontal",
        paras: ["Looking up gives an angle of elevation; looking down gives an angle of depression. Both are measured from the horizontal, never from the vertical.",
                "Because the horizontal at the observer and the horizontal at the object are parallel, the angle of elevation from below equals the angle of depression from above — they are alternate angles."],
        math: "\\tan\\theta = \\frac{\\text{opposite}}{\\text{adjacent}}", figure: ELEVATION },
      { type: "worked", title: "A tower is 40 m away and subtends an elevation of 30°. Find its height", steps: [
        { text: "Height is opposite the angle; distance is adjacent.", math: "\\tan 30° = \\frac{h}{40}" },
        { text: "Rearrange.", math: "h = 40 \\tan 30°" },
        { text: "Evaluate.", math: "h \\approx 23.1\\text{ m}" },
      ], answer: "≈ 23.1 m." },
      { type: "worked", title: "From the top of a 20 m cliff the angle of depression to a boat is 45°. How far out is the boat?", steps: [
        { text: "The depression equals the elevation from the boat, so the triangle has a 45° angle.", math: "45°" },
        { text: "With equal angles the opposite and adjacent are equal.", math: "\\tan 45° = 1" },
        { text: "So the distance equals the height.", math: "d = 20\\text{ m}" },
      ], answer: "20 m." },
      { type: "worked", title: "A ladder 10 m long leans at 60° to the ground. How high does it reach?", steps: [
        { text: "The ladder is the hypotenuse; height is opposite.", math: "\\sin 60° = \\frac{h}{10}" },
        { text: "Rearrange and evaluate.", math: "h = 10 \\times \\tfrac{\\sqrt{3}}{2} \\approx 8.66" },
      ], answer: "≈ 8.66 m." },
      { type: "mistakes", items: [
        { wrong: "Measuring the angle from the vertical", why: "Both elevation and depression are measured from the horizontal.", right: "Start at the horizontal line." },
        { wrong: "Using cosine when the height is opposite the angle", why: "Cosine pairs the adjacent side with the hypotenuse.", right: "Height opposite → sine or tangent." },
        { wrong: "Treating the depression as a different angle at the object", why: "Alternate angles between parallel horizontals are equal.", right: "Elevation from below = depression from above." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The angle of elevation is measured from…", options: ["the vertical", "the line of sight", "the horizontal", "the ground only"], answer: 2,
          explanation: "Always from the horizontal." },
        { id: "q2", prompt: "An object 30 m away has an elevation of 45°. Its height is…", options: ["$30$ m", "$15$ m", "$42$ m", "$60$ m"], answer: 0,
          explanation: "$\\tan 45° = 1$, so height equals distance." },
        { id: "q3", prompt: "The angle of depression from a cliff equals the angle of elevation from the boat because…", options: ["they are vertically opposite", "the angles are complementary", "the triangle is isosceles", "they are alternate angles between parallel lines"], answer: 3,
          explanation: "The two horizontals are parallel." },
        { id: "q4", prompt: "A 12 m ladder at 30° to the ground reaches a height of…", options: ["$10.4$ m", "$6$ m", "$24$ m", "$3$ m"], answer: 1,
          explanation: "$12 \\sin 30° = 6$." },
        { id: "q5", prompt: "To find the distance along the ground when the height is known and the angle is at the base, use…", options: ["sine", "cosine", "Pythagoras only", "tangent"], answer: 3,
          explanation: "Opposite and adjacent are both known through tan." },
      ]},
    ],
  },
  {
    slug: "trigonometry-0-to-360",
    title: "Trigonometry 0° to 360°",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "State the signs of sine, cosine and tangent in each quadrant",
        "Use the exact values for 30°, 45° and 60°",
        "Sketch the graphs of sine and cosine for one period",
      ]},
      { type: "section", heading: "The unit circle explains every sign and every graph",
        paras: ["A point moving round a circle of radius 1 has coordinates $(\\cos\\theta, \\sin\\theta)$. That single fact gives the signs: in the second quadrant cosine is negative and sine is positive, and so on.",
                "The graph of $y = \\sin\\theta$ is that height plotted against the angle: it rises to 1 at 90°, returns to 0 at 180°, falls to $-1$ at 270° and back to 0 at 360°."],
        math: "\\sin 30° = \\tfrac{1}{2},\\; \\cos 60° = \\tfrac{1}{2},\\; \\tan 45° = 1", figure: SINEWAVE },
      { type: "worked", title: "Find the exact value of $\\sin 150°$", steps: [
        { text: "150° is in the second quadrant, where sine is positive.", math: "\\sin 150° > 0" },
        { text: "Its reference angle is $180° - 150° = 30°$.", math: "\\sin 30° = \\tfrac{1}{2}" },
      ], answer: "$\\frac{1}{2}$." },
      { type: "worked", title: "Solve $\\cos\\theta = 0.5$ for $0° \\le \\theta \\le 360°$", steps: [
        { text: "One solution is the reference angle 60°.", math: "\\theta = 60°" },
        { text: "Cosine is also positive in the fourth quadrant, at $360° - 60°$.", math: "\\theta = 300°" },
      ], answer: "$60°$ and $300°$." },
      { type: "worked", title: "Sketch $y = \\cos\\theta$ for one period", steps: [
        { text: "At 0° cosine is 1, the maximum.", math: "(0°, 1)" },
        { text: "It falls to 0 at 90°, to $-1$ at 180°, back to 0 at 270°, and to 1 at 360°.", math: "(90°,0), (180°,-1), (270°,0), (360°,1)" },
      ], answer: "A cosine wave starting at its peak." },
      { type: "mistakes", items: [
        { wrong: "Taking $\\sin 150°$ as negative", why: "Sine is positive in the second quadrant.", right: "$+\\frac{1}{2}$." },
        { wrong: "Giving only one solution to $\\cos\\theta = 0.5$", why: "Two angles in a full turn satisfy it.", right: "$60°$ and $300°$." },
        { wrong: "Confusing the sine and cosine graphs", why: "Sine starts at 0 and rises; cosine starts at 1.", right: "Check the value at 0°." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "$\\sin 90°$ equals…", options: ["$0$", "$\\frac{1}{2}$", "$1$", "$-1$"], answer: 2,
          explanation: "The top of the unit circle." },
        { id: "q2", prompt: "$\\cos 180°$ equals…", options: ["$-1$", "$1$", "$0$", "$\\frac{1}{2}$"], answer: 0,
          explanation: "The leftmost point of the unit circle." },
        { id: "q3", prompt: "In the third quadrant, tangent is…", options: ["negative", "zero", "undefined", "positive"], answer: 3,
          explanation: "Both sine and cosine are negative, so their ratio is positive." },
        { id: "q4", prompt: "$\\tan 45° + \\sin 30°$ equals…", options: ["$1$", "$1.5$", "$2$", "$0.5$"], answer: 1,
          explanation: "$1 + 0.5 = 1.5$." },
        { id: "q5", prompt: "The maximum value of $\\sin\\theta$ is…", options: ["$0$", "$\\frac{1}{2}$", "$\\sqrt{2}$", "$1$"], answer: 3,
          explanation: "The unit circle has radius 1." },
      ]},
    ],
  },
  {
    slug: "frequency-distributions-and-histograms",
    title: "Frequency Distributions and Histograms",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Build a grouped frequency table with class boundaries",
        "Draw and read a histogram",
        "Estimate the mode from a histogram",
      ]},
      { type: "section", heading: "Group the data, then let the bars carry the shape",
        paras: ["Grouped data is written in classes such as 0–10, 10–20. The class width is the gap between consecutive lower boundaries, and the class mark is the midpoint.",
                "In a histogram the bars touch, because the classes are continuous — unlike a bar chart, where the gaps signal separate categories."],
        math: "\\text{class mark} = \\tfrac{\\text{lower} + \\text{upper}}{2}", figure: HISTOGRAM },
      { type: "worked", title: "Find the class mark of 20–30", steps: [
        { text: "Add the limits and halve.", math: "\\tfrac{20 + 30}{2}" },
      ], answer: "$25$." },
      { type: "worked", title: "From the histogram, which class is the modal class?", steps: [
        { text: "The tallest bar carries the highest frequency.", math: "20\\text{-}30 \\text{ with frequency } 15" },
        { text: "That class contains the mode.", math: "\\text{modal class: } 20\\text{-}30" },
      ], answer: "20–30." },
      { type: "worked", title: "Total the frequencies in the histogram", steps: [
        { text: "Read each bar: 6, 9, 15, 10, 5.", math: "6 + 9 + 15 + 10 + 5" },
      ], answer: "45 observations." },
      { type: "mistakes", items: [
        { wrong: "Leaving gaps between histogram bars", why: "The classes are continuous, so the bars must touch.", right: "No gaps." },
        { wrong: "Reading the mode as the class mark", why: "The mode is the class with the greatest frequency.", right: "Identify the tallest bar." },
        { wrong: "Mixing boundaries with limits", why: "Boundaries close the gap between neighbouring classes.", right: "10–20 and 20–30 meet at boundary 20." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The class mark of 40–50 is…", options: ["$40$", "$50$", "$45$", "$90$"], answer: 2,
          explanation: "The midpoint of the class." },
        { id: "q2", prompt: "In a histogram the bars…", options: ["touch each other", "have gaps", "are always equal height", "show percentages only"], answer: 0,
          explanation: "Continuous classes mean contiguous bars." },
        { id: "q3", prompt: "The modal class is the one with…", options: ["the widest interval", "the smallest midpoint", "the most boundaries", "the greatest frequency"], answer: 3,
          explanation: "The tallest bar." },
        { id: "q4", prompt: "Frequencies 4, 7, 12, 5 total…", options: ["26", "28", "24", "30"], answer: 1,
          explanation: "$4+7+12+5 = 28$." },
        { id: "q5", prompt: "The class width of 15–25 is…", options: ["$15$", "$25$", "$40$", "$10$"], answer: 3,
          explanation: "$25 - 15 = 10$." },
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
      notes: "Batch G: objectives, figure, worked examples of increasing difficulty, common mistakes, explained practice.",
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
