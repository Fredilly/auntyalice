/**
 * WAEC Physics syllabus, as sections and items, each mapped to the lesson that teaches it
 * (null where nothing does yet). First pass from the published WAEC Physics structure —
 * a checklist for reviewers, to be corrected by a physics teacher.
 */
export const WAEC_PHYSICS = [
  { section: "Measurement and units", items: [
    { item: "Fundamental and derived quantities; SI units", slug: "physics-measurement" },
    { item: "Measuring length, mass, time, volume and temperature", slug: "physics-measurement" },
    { item: "Density and relative density", slug: "physics-measurement" },
    { item: "Dimensions and dimensional analysis", slug: "physics-dimensions" },
  ]},
  { section: "Motion", items: [
    { item: "Distance, displacement, speed, velocity and acceleration", slug: "physics-motion" },
    { item: "Equations of uniformly accelerated motion", slug: "physics-motion" },
    { item: "Distance–time and velocity–time graphs", slug: "physics-motion" },
    { item: "Projectile motion", slug: "physics-projectile" },
    { item: "Circular motion and angular speed", slug: "physics-circular-motion" },
    { item: "Simple harmonic motion", slug: "physics-shm" },
  ]},
  { section: "Forces and Newton's laws", items: [
    { item: "Types of force; contact and field forces", slug: "physics-forces" },
    { item: "Newton's three laws of motion and inertia", slug: "physics-forces" },
    { item: "Mass, weight and the gravitational field", slug: "physics-forces" },
    { item: "Friction", slug: "physics-forces" },
    { item: "Momentum and impulse", slug: "physics-forces" },
    { item: "Equilibrium of forces; resultant and resolution", slug: "physics-equilibrium" },
    { item: "Moments and conditions for equilibrium", slug: "physics-moments" },
  ]},
  { section: "Work, energy, power and machines", items: [
    { item: "Work and energy; conservation of energy", slug: "physics-energy" },
    { item: "Kinetic and potential energy; power", slug: "physics-energy" },
    { item: "Machines: mechanical advantage, velocity ratio, efficiency", slug: "physics-energy" },
  ]},
  { section: "Heat", items: [
    { item: "Temperature and thermometers; heat and temperature difference", slug: "physics-heat" },
    { item: "Heat capacity, specific heat capacity, latent heat", slug: "physics-heat" },
    { item: "Change of state: melting, boiling, latent heat", slug: "physics-heat" },
    { item: "Gas laws: Boyle, Charles, general gas equation", slug: "physics-gas-laws" },
    { item: "Heat transfer: conduction, convection, radiation", slug: "physics-heat-transfer" },
  ]},
  { section: "Waves and sound", items: [
    { item: "Wave parameters: wavelength, frequency, speed", slug: "physics-waves" },
    { item: "Sound waves; speed of sound; echoes; resonance", slug: "physics-waves" },
    { item: "Light: reflection, refraction, lenses and mirrors", slug: "physics-light" },
    { item: "Dispersion and colour; optical instruments", slug: "physics-light" },
    { item: "Electromagnetic waves and their uses", slug: "physics-em-waves" },
  ]},
  { section: "Electricity and magnetism", items: [
    { item: "Electrostatics: charges, fields, capacitors", slug: "physics-electrostatics" },
    { item: "Current, potential difference, resistance and Ohm's law", slug: "physics-current" },
    { item: "Resistors in series and parallel; internal resistance", slug: "physics-current" },
    { item: "Work, power and energy in electric circuits", slug: "physics-current" },
    { item: "Magnetic fields and electromagnets; motors and generators", slug: "physics-magnetism" },
    { item: "Transformers and power transmission", slug: "physics-transformers" },
  ]},
  { section: "Modern physics", items: [
    { item: "Atomic structure, electrons and the nucleus", slug: "physics-atomic" },
    { item: "Radioactivity: types, decay, half-life, uses and hazards", slug: "physics-radioactivity" },
    { item: "Photoelectric effect and wave–particle duality", slug: "physics-atomic" },
    { item: "Nuclear fission and fusion; energy from the nucleus", slug: "physics-radioactivity" },
  ]},
];

export const PHYSICS_COVERED = WAEC_PHYSICS.reduce((n, s) => n + s.items.filter((i) => i.slug).length, 0);
export const PHYSICS_TOTAL = WAEC_PHYSICS.reduce((n, s) => n + s.items.length, 0);
