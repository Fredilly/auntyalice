/**
 * WAEC English Language syllabus checklist.
 *
 * Structure follows the published scheme: Paper 1 (lexis and structure), Paper 2 (essay,
 * comprehension, summary) and Paper 3 (orals). Each item names the lesson that teaches it, or
 * null where nothing does. This is the honest denominator — the previous "8 objectives" list was
 * a sketch I wrote myself, which is exactly the mistake the Mathematics audit corrected.
 *
 * A reviewer is expected to argue with this file. It is a checklist, not academic approval.
 */
export const WAEC_ENGLISH = [
  { section: "Paper 1 — Lexis", items: [
    { item: "Everyday vocabulary in context", slug: "english-vocabulary-in-context" },
    { item: "Vocabulary of specific fields (health, law, government, science, agriculture…)", slug: "english-lexis-in-context" },
    { item: "Idioms, collocations and figurative usage", slug: "english-idioms" },
    { item: "Synonyms, antonyms, homonyms and sense relations", slug: "english-lexis-in-context" },
  ]},
  { section: "Paper 1 — Structure", items: [
    { item: "Concord (subject–verb agreement)", slug: "english-concord" },
    { item: "Tense and sequence of tenses", slug: "english-tenses" },
    { item: "Pronouns and antecedents", slug: "english-pronouns-and-antecedents" },
    { item: "Prepositions and structural words", slug: "english-prepositions" },
    { item: "Sentence patterns and clause types", slug: "english-sentence-patterns" },
    { item: "Punctuation and spelling", slug: "english-punctuation-and-spelling" },
    { item: "Word formation: number, degree, derivation", slug: "english-word-formation" },
  ]},
  { section: "Paper 2 Section A — Essay writing", items: [
    { item: "Formal letters", slug: "english-formal-letters" },
    { item: "Informal letters", slug: "english-informal-letters" },
    { item: "Argumentative / debate essay", slug: "english-argumentative-essay" },
    { item: "Narrative essay", slug: "english-narrative-essay" },
    { item: "Descriptive essay", slug: "english-descriptive-essay" },
    { item: "Expository essay", slug: "english-expository-essay" },
    { item: "Article writing", slug: "english-article-writing" },
    { item: "Report writing", slug: "english-report-writing" },
    { item: "Speech writing", slug: "english-speech-writing" },
    { item: "Creative writing", slug: "english-creative-writing" },
    { item: "Paragraphing, cohesion and length control (450 words)", slug: "english-paragraphing-and-cohesion" },
  ]},
  { section: "Paper 2 Section B — Comprehension", items: [
    { item: "Finding equivalents for words and phrases", slug: "english-vocabulary-in-context" },
    { item: "Factual comprehension", slug: "english-main-idea" },
    { item: "Inferential comprehension", slug: "english-inference" },
    { item: "Tone, attitude and implied meaning", slug: "english-tone-and-attitude" },
    { item: "Identifying grammatical structures in context", slug: "english-comprehension-skills" },
    { item: "Literary terms in context", slug: "english-comprehension-skills" },
    { item: "Recasting phrases into grammatical alternatives", slug: "english-comprehension-skills" },
  ]},
  { section: "Paper 2 Section C — Summary", items: [
    { item: "Extracting relevant points", slug: "english-summary-writing" },
    { item: "Writing concisely without repetition", slug: "english-summary-technique" },
    { item: "Summarising a specified portion of a passage", slug: "english-summary-technique" },
  ]},
  { section: "Paper 3 — Orals", items: [
    { item: "Vowels: pure vowels and diphthongs", slug: "english-oral-vowels" },
    { item: "Consonants and consonant clusters", slug: "english-oral-consonants" },
    { item: "Rhymes", slug: "english-oral-rhymes" },
    { item: "Word stress and syllable structure", slug: "english-oral-stress" },
    { item: "Emphatic stress and intonation", slug: "english-oral-intonation" },
    { item: "Phonetic symbols", slug: "english-oral-phonetic-symbols" },
  ]},
];

export function englishAudit() {
  const all = WAEC_ENGLISH.flatMap((s) => s.items.map((i) => ({ ...i, section: s.section })));
  return {
    total: all.length,
    covered: all.filter((i) => i.slug && !i.partial),
    partial: all.filter((i) => i.slug && i.partial),
    missing: all.filter((i) => !i.slug),
    all,
  };
}
