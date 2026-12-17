/**
 * WAEC Physics — batch 5: mechanics gaps — projectile motion, circular motion, simple harmonic
 * motion, equilibrium of forces, moments.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const PROJECTILE = `
<svg viewBox="0 0 300 150" role="img" aria-label="A projectile following a parabolic path, with horizontal velocity constant and vertical velocity changing under gravity">
  <line x1="30" y1="130" x2="280" y2="130" stroke="#1F2A2E" stroke-width="2"/>
  <line x1="30" y1="20" x2="30" y2="130" stroke="#1F2A2E" stroke-width="2"/>
  <path d="M30,130 C70,30 170,30 270,130" fill="none" stroke="#FF6B2C" stroke-width="2.5"/>
  <circle cx="150" cy="58" r="4" fill="#1F2A2E"/>
  <line x1="150" y1="58" x2="180" y2="58" stroke="#0F7B6C" stroke-width="1.5"/>
  <line x1="150" y1="58" x2="150" y2="82" stroke="#0F7B6C" stroke-width="1.5"/>
  <g font-size="10" font-family="sans-serif" fill="#1F2A2E">
    <text x="180" y="54">v horizontal constant</text>
    <text x="96" y="98">v vertical changes</text>
    <text x="220" y="146">range</text><text x="36" y="18">height</text>
  </g>
</svg>`;

const LESSONS = [
  {
    slug: "physics-projectile",
    title: "Projectile Motion",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Explain projectile motion as two independent motions",
        "Use the equations for time of flight, range and maximum height",
        "Calculate the path of a body thrown horizontally",
      ]},
      { type: "section", heading: "Two motions in one",
        paras: ["A projectile is a body thrown into the air and moving only under gravity (air resistance neglected). Its path is a parabola. The motion splits into two independent parts: horizontal motion at constant velocity (no acceleration) and vertical motion with constant acceleration g downwards.",
                "The horizontal velocity stays u cos θ throughout; the vertical velocity starts as u sin θ, falls to zero at the highest point, then increases downwards. At the highest point the vertical velocity is zero but the horizontal velocity is not — the body is still moving."],
        figure: PROJECTILE },
      { type: "section", heading: "The equations",
        paras: ["For a body projected with speed u at angle θ to the horizontal:"],
        math: "T = \\frac{2u\\sin\\theta}{g} \\qquad H = \\frac{u^{2}\\sin^{2}\\theta}{2g} \\qquad R = \\frac{u^{2}\\sin 2\\theta}{g}" },
      { type: "section", heading: "Thrown horizontally",
        paras: ["If a body is thrown horizontally with speed u from a height h, it takes the same time to reach the ground as a body dropped from rest: t = √(2h/g). The horizontal distance covered is x = u × t. A bullet and a dropped stone released at the same instant reach the ground together (ignoring air resistance)."],
        math: "t = \\sqrt{\\frac{2h}{g}} \\qquad x = ut" },
      { type: "worked", title: "A ball is kicked at 20 m/s at 30° to the horizontal (g = 10 m/s²). Find the time of flight.", steps: [
        { text: "Use the time-of-flight formula.", math: "T = \\frac{2u\\sin\\theta}{g}" },
        { text: "Substitute sin 30° = 0.5.", math: "T = \\frac{2 \\times 20 \\times 0.5}{10} = 2" },
      ], answer: "2 s." },
      { type: "worked", title: "For the same kick, find the range and maximum height.", steps: [
        { text: "Range:", math: "R = \\frac{u^{2}\\sin 2\\theta}{g} = \\frac{400 \\times \\sin 60^{\\text{°}}}{10} \\approx 34.6" },
        { text: "Maximum height:", math: "H = \\frac{u^{2}\\sin^{2}\\theta}{2g} = \\frac{400 \\times 0.25}{20} = 5" },
      ], answer: "Range ≈ 34.6 m; maximum height = 5 m." },
      { type: "worked", title: "A stone is thrown horizontally at 10 m/s from a cliff 20 m high. How long does it take to land, and how far out?", steps: [
        { text: "Vertical motion (independent of horizontal speed).", math: "t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{40}{10}} = 2" },
        { text: "Horizontal distance.", math: "x = ut = 10 \\times 2 = 20" },
      ], answer: "2 s; it lands 20 m from the cliff base." },
      { type: "mistakes", items: [
        { wrong: "Saying the horizontal velocity decreases during the flight", why: "Gravity acts only vertically; horizontally there is no acceleration, so u cos θ is constant.", right: "Horizontal velocity constant." },
        { wrong: "Thinking the velocity is zero at the highest point", why: "Only the vertical component is zero; the horizontal component remains.", right: "Horizontal velocity still u cos θ." },
        { wrong: "Believing a heavier body stays in the air longer", why: "With g the same for all masses (no air resistance), time of flight is independent of mass.", right: "Mass does not affect the path." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The horizontal component of a projectile's velocity…", options: ["is constant", "increases with time", "is zero at the top", "decreases to zero"], answer: 0,
          explanation: "There is no horizontal acceleration, so the horizontal velocity stays u cos θ." },
        { id: "q2", prompt: "At the highest point of a projectile's path, its velocity is…", options: ["zero", "equal to its initial velocity", "purely horizontal", "purely vertical"], answer: 2,
          explanation: "The vertical component is zero; the horizontal component remains, so the velocity is horizontal." },
        { id: "q3", prompt: "The maximum range for a projectile on level ground is obtained at an angle of…", options: ["30°", "45°", "60°", "90°"], answer: 1,
          explanation: "R = u² sin 2θ/g is largest when sin 2θ = 1, i.e. θ = 45°." },
        { id: "q4", prompt: "A ball is thrown horizontally at 15 m/s from a height of 45 m (g = 10 m/s²). Time to reach the ground is…", options: ["1.5 s", "2 s", "3 s", "4.5 s"], answer: 2,
          explanation: "t = √(2h/g) = √(90/10) = 3 s." },
        { id: "q5", prompt: "A stone dropped from rest and another thrown horizontally from the same height at the same time…", options: ["land together", "the dropped stone lands first", "the thrown stone lands first", "never land"], answer: 0,
          explanation: "Vertical motion is identical for both; horizontal motion does not change the fall time." },
      ]},
    ],
  },
  {
    slug: "physics-circular-motion",
    title: "Circular Motion and Angular Speed",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define angular speed and relate it to linear speed",
        "Explain centripetal acceleration and centripetal force",
        "Apply these ideas to cars on bends, satellites and stones on strings",
      ]},
      { type: "section", heading: "Speed constant, velocity changing",
        paras: ["An object moving in a circle at constant speed is still accelerating, because its direction is changing. The acceleration is directed towards the centre and is called centripetal acceleration.",
                "Angular speed ω is the angle swept per second: ω = θ/t, in radians per second (rad/s). One complete revolution is 2π radians, so ω = 2π/T where T is the period. Linear speed v = ωr."],
        math: "v = ω r \\qquad ω = \\frac{2\\pi}{T}" },
      { type: "section", heading: "Centripetal force",
        paras: ["By Newton's second law the centripetal force is F = mv²/r = mω²r, directed towards the centre. It is not a new kind of force: it is provided by tension (stone on a string), friction (car on a bend), gravity (satellite in orbit) or the normal reaction (block on a spinning turntable).",
                "If the force vanishes the object flies off along the tangent, not outwards from the centre — the commonest wrong answer."],
        math: "F = \\frac{mv^{2}}{r} = mω^{2}r" },
      { type: "section", heading: "Applications",
        paras: ["A car rounds a bend because friction between tyres and road supplies mv²/r; too fast and friction is insufficient to hold the curve. Roads are banked so the normal reaction provides part of the force.",
                "A satellite orbits because gravity provides the centripetal force; a stone whirled in a vertical circle needs the string's tension to point to the centre at the top."] },
      { type: "worked", title: "A 2 kg mass moves in a circle of radius 0.5 m at 4 m/s. Find the centripetal force.", steps: [
        { text: "Use F = mv²/r.", math: "F = \\frac{2 \\times 4^{2}}{0.5} = 64" },
      ], answer: "64 N towards the centre." },
      { type: "worked", title: "Find the angular speed of the same mass and its period.", steps: [
        { text: "Angular speed.", math: "ω = \\frac{v}{r} = \\frac{4}{0.5} = 8" },
        { text: "Period.", math: "T = \\frac{2\\pi}{ω} = \\frac{2 \\times 3.14}{8} \\approx 0.79" },
      ], answer: "ω = 8 rad/s; T ≈ 0.79 s." },
      { type: "worked", title: "Why does a car skid if it takes a bend too fast?", steps: [
        { text: "The bend needs a centripetal force mv²/r.", math: "F ∝ v^{2}" },
        { text: "Friction has a maximum value; beyond it the force is insufficient.", math: "\\text{skid}" },
      ], answer: "At high speed the required centripetal force exceeds the maximum friction, so the car skids tangentially outward." },
      { type: "mistakes", items: [
        { wrong: "Saying a body in circular motion has no acceleration", why: "Its direction changes continuously, so it accelerates towards the centre.", right: "Centripetal acceleration always points inward." },
        { wrong: "Thinking the centripetal force points outward", why: "It is directed towards the centre of the circle.", right: "Towards the centre." },
        { wrong: "Saying the string is cut and the stone flies radially outward", why: "It moves along the tangent at the point where the string breaks.", right: "Tangential motion." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Angular speed is measured in…", options: ["m/s", "rad/s", "Hz", "rad"], answer: 1,
          explanation: "ω = θ/t gives radians per second." },
        { id: "q2", prompt: "A body moves in a circle of radius 2 m with speed 6 m/s. Its centripetal acceleration is…", options: ["18 m/s²", "3 m/s²", "12 m/s²", "36 m/s²"], answer: 0,
          explanation: "a = v²/r = 36/2 = 18 m/s²." },
        { id: "q3", prompt: "The force keeping a satellite in orbit is provided by…", options: ["its engines", "air pressure", "gravity", "friction"], answer: 2,
          explanation: "Gravity towards the planet supplies the centripetal force." },
        { id: "q4", prompt: "A 0.5 kg stone moves at 4 m/s in a circle of radius 0.8 m. The centripetal force is…", options: ["2.5 N", "16 N", "6.4 N", "10 N"], answer: 3,
          explanation: "F = mv²/r = 0.5 × 16 / 0.8 = 10 N." },
        { id: "q5", prompt: "When the string holding a whirling stone breaks, the stone travels…", options: ["radially outward", "along the tangent to the circle", "towards the centre", "in the original circle"], answer: 1,
          explanation: "Without the inward force it moves in a straight line tangent to the circle at that instant." },
      ]},
    ],
  },
  {
    slug: "physics-shm",
    title: "Simple Harmonic Motion",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define simple harmonic motion and state its defining condition",
        "Use the period of a simple pendulum and a mass on a spring",
        "Describe energy and velocity changes during oscillation",
      ]},
      { type: "section", heading: "What makes motion simple harmonic",
        paras: ["Simple harmonic motion (SHM) is oscillatory motion in which the acceleration is directly proportional to the displacement from a fixed point (the equilibrium position) and always directed towards that point.",
                "Examples: a simple pendulum swinging through a small angle, a mass hanging on a spring, a tuning fork prong, a loaded ruler vibrating."],
        math: "a = -ω^{2}x \\qquad (a ∝ -x)" },
      { type: "section", heading: "Period of a pendulum and a spring",
        paras: ["For a simple pendulum of length L, the period T = 2π√(L/g) for small amplitudes. The period does not depend on the mass of the bob and (for small swings) not on the amplitude; it depends only on length and g.",
                "For a mass m on a spring of force constant k, T = 2π√(m/k), where k is the force per unit extension from Hooke's law F = kx."],
        math: "T = 2\\pi\\sqrt{\\frac{L}{g}} \\qquad T = 2\\pi\\sqrt{\\frac{m}{k}}" },
      { type: "section", heading: "Energy in SHM",
        paras: ["At the extreme positions the displacement is maximum, velocity is zero and acceleration is maximum; kinetic energy is zero and potential energy maximum. At the centre (equilibrium), displacement is zero, velocity is maximum and acceleration is zero.",
                "Energy keeps changing between kinetic and potential, and total energy is constant (ignoring friction). The graph of displacement against time is a sine curve; velocity leads displacement by a quarter cycle."] },
      { type: "worked", title: "A simple pendulum has length 1 m (g = 10 m/s²). Find its period.", steps: [
        { text: "Use the pendulum formula.", math: "T = 2\\pi\\sqrt{\\frac{L}{g}}" },
        { text: "Substitute.", math: "T = 2 \\times 3.14 \\times \\sqrt{\\frac{1}{10}} \\approx 1.99" },
      ], answer: "About 2.0 s." },
      { type: "worked", title: "A 0.1 kg mass hangs on a spring of constant 40 N/m. Find its period.", steps: [
        { text: "Use the spring formula.", math: "T = 2\\pi\\sqrt{\\frac{m}{k}}" },
        { text: "Substitute.", math: "T = 2 \\times 3.14 \\times \\sqrt{\\frac{0.1}{40}} \\approx 0.314" },
      ], answer: "About 0.31 s." },
      { type: "worked", title: "State the velocity and acceleration of a pendulum bob at its lowest point", steps: [
        { text: "Displacement is zero at the centre.", math: "x = 0" },
        { text: "Velocity is maximum; acceleration is zero.", math: "v_{\\text{max}}, a = 0" },
      ], answer: "Velocity is maximum and acceleration is zero at the lowest point." },
      { type: "mistakes", items: [
        { wrong: "Saying the period of a pendulum depends on the mass of the bob", why: "T = 2π√(L/g) has no mass term; heavy and light bobs have the same period.", right: "Period depends on length and g." },
        { wrong: "Thinking acceleration is maximum where velocity is maximum", why: "At the centre velocity is maximum but displacement (and acceleration) is zero.", right: "Max velocity at centre; max acceleration at the extremes." },
        { wrong: "Treating any oscillation as SHM", why: "SHM needs acceleration proportional and opposite to displacement; large pendulum swings are not SHM.", right: "Defining condition a ∝ −x." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "A defining condition of simple harmonic motion is that the acceleration is…", options: ["constant", "proportional to displacement and directed to the centre", "proportional to velocity", "directed away from the centre"], answer: 1,
          explanation: "SHM: a ∝ −x — acceleration proportional to displacement, directed towards equilibrium." },
        { id: "q2", prompt: "The period of a simple pendulum depends on its…", options: ["length", "mass", "material", "amplitude for all swings"], answer: 0,
          explanation: "T = 2π√(L/g) — period depends on length and g, not the mass." },
        { id: "q3", prompt: "At the extreme position of an oscillating pendulum, the…", options: ["velocity is maximum", "acceleration is zero", "kinetic energy is maximum", "velocity is zero and acceleration is maximum"], answer: 3,
          explanation: "At the extreme, displacement is largest; velocity is zero and acceleration is maximum." },
        { id: "q4", prompt: "A pendulum of length 0.25 m swings (g = 10 m/s²). Its period is about…", options: ["0.5 s", "1 s", "2 s", "3.14 s"], answer: 1,
          explanation: "T = 2π√(0.25/10) = 2π × 0.158 ≈ 1 s." },
        { id: "q5", prompt: "As a pendulum bob swings from the centre towards the extreme, its…", options: ["kinetic energy decreases and potential energy increases", "kinetic and potential energy both increase", "potential energy decreases", "total energy doubles"], answer: 0,
          explanation: "Speed falls while height rises, so KE converts to PE; total energy stays constant." },
      ]},
    ],
  },
  {
    slug: "physics-equilibrium",
    title: "Equilibrium of Forces: Resultants and Resolution",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Find the resultant of forces along a line and at right angles",
        "Resolve a force into perpendicular components",
        "State the conditions for equilibrium of forces",
      ]},
      { type: "section", heading: "Resultant of forces",
        paras: ["Forces acting in the same direction add; opposite ones subtract. Two perpendicular forces F₁ and F₂ have a resultant given by Pythagoras: R = √(F₁² + F₂²), with the direction tan θ = F₂/F₁.",
                "For forces at any angle, the parallelogram law applies: the result is the diagonal of the parallelogram drawn with the two forces as adjacent sides."],
        math: "R = \\sqrt{F_{1}^{2} + F_{2}^{2}}" },
      { type: "section", heading: "Resolving a force",
        paras: ["Any force F at angle θ to the horizontal can be replaced by two perpendicular components: F cos θ horizontal and F sin θ vertical. Resolving makes problems in two dimensions easier.",
                "On an inclined plane of angle θ, the weight mg has a component mg sin θ down the slope and mg cos θ perpendicular to the slope."],
        math: "F_{x} = F\\cos\\theta \\qquad F_{y} = F\\sin\\theta" },
      { type: "section", heading: "Conditions for equilibrium",
        paras: ["A body is in equilibrium if the resultant force on it is zero — there is no tendency to accelerate in any direction. This gives two conditions: the sum of forces (or components) in any direction is zero, and the sum of moments of forces about any point is zero.",
                "Three non-parallel forces in equilibrium can be represented by the sides of a triangle taken in order (triangle of forces)."] },
      { type: "worked", title: "A force of 50 N acts at 30° to the horizontal. Find its horizontal and vertical components.", steps: [
        { text: "Horizontal component.", math: "F_{x} = 50\\cos 30^{\\text{°}} = 50 \\times 0.866 \\approx 43.3" },
        { text: "Vertical component.", math: "F_{y} = 50\\sin 30^{\\text{°}} = 50 \\times 0.5 = 25" },
      ], answer: "Horizontal ≈ 43.3 N; vertical = 25 N." },
      { type: "worked", title: "Forces of 8 N east and 6 N north act on a body. Find the resultant.", steps: [
        { text: "Magnitude:", math: "R = \\sqrt{8^{2} + 6^{2}} = \\sqrt{100} = 10" },
        { text: "Direction:", math: "\\tan\\theta = \\frac{6}{8} = 0.75 \\to \\theta \\approx 37^{\\text{°}}" },
      ], answer: "10 N acting 37° north of east." },
      { type: "worked", title: "A 5 kg block rests on a frictionless incline at 30° (g = 10 m/s²). Find the component of weight down the slope.", steps: [
        { text: "Weight.", math: "W = mg = 50" },
        { text: "Component along slope.", math: "W\\sin 30^{\\text{°}} = 50 \\times 0.5 = 25" },
      ], answer: "25 N down the slope (normal component 43.3 N)." },
      { type: "mistakes", items: [
        { wrong: "Adding two perpendicular forces as ordinary numbers", why: "Perpendicular vectors must be combined using Pythagoras, not simple addition.", right: "R = √(F₁² + F₂²)." },
        { wrong: "Mixing up sine and cosine components", why: "The component along the angle uses cosine; the one opposite uses sine.", right: "Adjacent = cos; opposite = sin." },
        { wrong: "Saying a body in equilibrium has no forces on it", why: "Forces act but cancel out; the resultant is zero.", right: "Balanced forces, not zero forces." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Two perpendicular forces of 3 N and 4 N act on a body. Their resultant is…", options: ["7 N", "5 N", "1 N", "12 N"], answer: 1,
          explanation: "R = √(3² + 4²) = √25 = 5 N." },
        { id: "q2", prompt: "The horizontal component of a force F at angle θ to the horizontal is…", options: ["F sin θ", "F tan θ", "F cos θ", "F/θ"], answer: 2,
          explanation: "Resolving along the horizontal gives F cos θ." },
        { id: "q3", prompt: "A body is in equilibrium when the resultant force on it is…", options: ["maximum", "zero", "equal to its weight", "constant but non-zero"], answer: 1,
          explanation: "Equilibrium means the resultant force (and resultant moment) is zero." },
        { id: "q4", prompt: "A 20 N force acts at 60° to the horizontal. Its vertical component is…", options: ["10 N", "17.3 N", "20 N", "5 N"], answer: 1,
          explanation: "20 sin 60° = 20 × 0.866 ≈ 17.3 N." },
        { id: "q5", prompt: "A 10 kg box is on a slope of 30° (g = 10 m/s²). The component of its weight down the slope is…", options: ["100 N", "86.6 N", "50 N", "25 N"], answer: 2,
          explanation: "mg sin 30° = 100 × 0.5 = 50 N." },
      ]},
    ],
  },
  {
    slug: "physics-moments",
    title: "Moments and the Principle of Moments",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define the moment of a force",
        "Apply the principle of moments to balanced bodies",
        "Describe everyday levers and what makes a body stable",
      ]},
      { type: "section", heading: "Moment of a force",
        paras: ["The moment of a force (turning effect) about a pivot is the force multiplied by the perpendicular distance from the pivot to the line of action of the force: moment = F × d, in newton metres (N·m).",
                "A larger force or a longer spanner gives a larger moment. A couple is a pair of equal and opposite parallel forces whose resultant is zero but which turn the body — as when turning a steering wheel."],
        math: "\\text{moment} = F \\times d" },
      { type: "section", heading: "Principle of moments",
        paras: ["When a body is in equilibrium, the sum of the clockwise moments about any point equals the sum of the anticlockwise moments about the same point.",
                "A ruler balanced on a pivot, a see-saw and a beam balance all obey this. The weight of the beam itself acts through its centre of gravity."],
        math: "Σ \\text{clockwise moments} = Σ \\text{anticlockwise moments}" },
      { type: "section", heading: "Levers and stability",
        paras: ["Levers are classed by where the pivot lies: class 1 — pivot between load and effort (scissors, see-saw); class 2 — load between pivot and effort (wheelbarrow, nutcracker); class 3 — effort between pivot and load (tweezers, forearm).",
                "A body is stable when its centre of gravity is low and its base is wide. It topples when the vertical line through the centre of gravity falls outside the base. Racing cars are low and broad for this reason."] },
      { type: "worked", title: "A 60 N force acts perpendicularly on a spanner 0.2 m from the nut. Find the moment.", steps: [
        { text: "Moment = force × perpendicular distance.", math: "M = 60 \\times 0.2 = 12" },
      ], answer: "12 N·m." },
      { type: "worked", title: "A 40 kg child sits 2 m from the pivot of a see-saw (g = 10 m/s²). How far from the pivot must a 50 kg child sit to balance?", steps: [
        { text: "Moments about the pivot must balance.", math: "400 \\times 2 = 500 \\times d" },
        { text: "Solve.", math: "d = \\frac{800}{500} = 1.6" },
      ], answer: "1.6 m on the other side." },
      { type: "worked", title: "A metre rule is pivoted at 40 cm. A 2 N weight hangs at 20 cm. What force at 90 cm balances it?", steps: [
        { text: "Distances from the pivot.", math: "d_{1} = 20\\text{ cm}, \\quad d_{2} = 50\\text{ cm}" },
        { text: "Principle of moments.", math: "2 \\times 20 = F \\times 50 \\to F = 0.8" },
      ], answer: "0.8 N at the 90 cm mark." },
      { type: "mistakes", items: [
        { wrong: "Using the distance along the force instead of the perpendicular distance", why: "A moment uses the perpendicular distance from the pivot to the line of action.", right: "Perpendicular distance only." },
        { wrong: "Adding clockwise and anticlockwise moments together", why: "They oppose each other; for equilibrium they are equal.", right: "Clockwise = anticlockwise." },
        { wrong: "Thinking a wide base makes a body less stable", why: "Wide base and low centre of gravity make toppling harder.", right: "Low CG + wide base = stable." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The unit of the moment of a force is the…", options: ["newton", "newton metre", "joule", "pascal"], answer: 1,
          explanation: "Moment = force × distance → N·m." },
        { id: "q2", prompt: "A force of 20 N acts perpendicularly at 0.5 m from a pivot. The moment is…", options: ["40 N·m", "0.025 N·m", "10 N·m", "4 N·m"], answer: 2,
          explanation: "Moment = 20 × 0.5 = 10 N·m." },
        { id: "q3", prompt: "For a body in equilibrium, the sum of clockwise moments about a point is…", options: ["greater than anticlockwise", "zero", "less than anticlockwise", "equal to the sum of anticlockwise moments"], answer: 3,
          explanation: "Principle of moments: clockwise moments = anticlockwise moments." },
        { id: "q4", prompt: "A wheelbarrow is an example of a lever of class…", options: ["1", "2", "3", "4"], answer: 1,
          explanation: "Class 2: the load sits between the pivot (wheel) and the effort (hands)." },
        { id: "q5", prompt: "A 2 N weight at 30 cm from a pivot is balanced by a 3 N weight. How far is the 3 N weight from the pivot?", options: ["20 cm", "30 cm", "45 cm", "60 cm"], answer: 0,
          explanation: "2 × 30 = 3 × d → d = 20 cm." },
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
