/**
 * WAEC General Mathematics / Mathematics (Core) syllabus, as sections and items, with the
 * lesson that teaches each — or null where nothing does.
 *
 * Source: the published WAEC Core Mathematics syllabus structure (sections A–I). This file
 * exists because the old coverage metric counted our own topic list and called it 27/27. The
 * syllabus is larger than our list, and pretending otherwise is how a curriculum looks finished
 * while a candidate meets matrices for the first time in the exam hall.
 *
 * `slug` is the lesson that covers the item; `partial` means the lesson touches it without
 * teaching it fully. Reviewers are expected to correct this file — it is a checklist, not a
 * claim of academic approval.
 */
export const WAEC_MATHS = [
  { section: "A. Number and Numeration", items: [
    { item: "Number bases: conversion and operations", slug: "number-bases" },
    { item: "Modular arithmetic", slug: "modular-arithmetic" },
    { item: "Fractions, decimals and approximations", slug: "approximation-and-rounding", partial: true },
    { item: "Indices and standard form", slug: "laws-of-indices" },
    { item: "Logarithms and antilogarithms", slug: "logarithms" },
    { item: "Sequence and series (AP, GP)", slug: "sequences-and-series" },
    { item: "Sets and Venn diagrams", slug: "sets-and-venn-diagrams" },
    { item: "Logical reasoning", slug: "logical-reasoning" },
    { item: "Integers and rational numbers", slug: "integers-and-rational-numbers" },
    { item: "Surds and rationalisation", slug: "surds" },
    { item: "Matrices and determinants (2×2)", slug: "matrices-and-determinants" },
    { item: "Ratio, proportion and rates", slug: "ratio-and-proportion" },
    { item: "Percentages: profit, loss, discount", slug: "percentages-and-profit" },
    { item: "Simple interest", slug: "simple-interest" },
    { item: "Compound interest, depreciation, hire purchase", slug: "compound-interest", partial: true },
    { item: "Variation: direct, inverse, joint, partial", slug: "variation" },
  ]},
  { section: "B. Algebraic Processes", items: [
    { item: "Formulating and evaluating expressions", slug: "algebraic-expressions" },
    { item: "Expansion, factorisation, binary operations", slug: "algebraic-expressions", partial: true },
    { item: "Simple equations and change of subject", slug: "change-of-subject" },
    { item: "Simultaneous equations (elimination, substitution, graphical)", slug: "simultaneous-equations" },
    { item: "Quadratic equations and graphs", slug: "quadratic-equations" },
    { item: "Linear inequalities", slug: "linear-inequalities" },
    { item: "Algebraic fractions", slug: "algebraic-fractions" },
    { item: "Functions and relations", slug: "functions-and-relations" },
  ]},
  { section: "C. Mensuration", items: [
    { item: "Lengths, perimeters, areas", slug: "mensuration" },
    { item: "Volumes and surface areas of solids", slug: "mensuration", partial: true },
  ]},
  { section: "D. Geometry", items: [
    { item: "Angles, parallel lines, polygons", slug: "polygons" },
    { item: "Triangles: congruence and similarity", slug: "similar-triangles" },
    { item: "Circle theorems", slug: "circle-theorems" },
    { item: "Geometric constructions and loci", slug: "constructions-and-loci" },
  ]},
  { section: "E. Coordinate Geometry", items: [
    { item: "Coordinates, gradient, midpoint, distance, straight lines", slug: "coordinate-geometry" },
  ]},
  { section: "F. Trigonometry", items: [
    { item: "Sine, cosine, tangent of acute angles", slug: "trigonometry-sohcahtoa" },
    { item: "Sine and cosine rules", slug: "sine-and-cosine-rules" },
    { item: "Angles of elevation and depression", slug: "angles-of-elevation-and-depression" },
    { item: "Trigonometric ratios 0°–360°, graphs of sine and cosine", slug: "trigonometry-0-to-360" },
    { item: "Bearings", slug: "bearings" },
  ]},
  { section: "G. Introductory Calculus", items: [
    { item: "Differentiation of algebraic functions", slug: "differentiation" },
    { item: "Integration of simple algebraic functions", slug: "integration" },
  ]},
  { section: "H. Statistics and Probability", items: [
    { item: "Frequency distribution, histograms, polygons", slug: "frequency-distributions-and-histograms" },
    { item: "Mean, median, mode (discrete and grouped)", slug: "mean-median-mode" },
    { item: "Cumulative frequency curve (ogive)", slug: "cumulative-frequency" },
    { item: "Pie charts and bar charts", slug: "pie-charts" },
    { item: "Measures of dispersion: range, quartiles, variance, standard deviation", slug: "measures-of-dispersion" },
    { item: "Probability: experimental, theoretical, combined", slug: "probability", partial: true },
  ]},
  { section: "I. Vectors and Transformation", items: [
    { item: "Vectors in a plane", slug: "vectors" },
    { item: "Transformations: reflection, rotation, translation, enlargement", slug: "transformations" },
  ]},
];

export function audit() {
  const all = WAEC_MATHS.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })));
  const covered = all.filter((i) => i.slug && !i.partial);
  const partial = all.filter((i) => i.slug && i.partial);
  const missing = all.filter((i) => !i.slug);
  return { total: all.length, covered, partial, missing, all };
}
