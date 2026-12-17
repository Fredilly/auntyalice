/**
 * WAEC English Language — Paper 3 (Orals): the six remaining items.
 * Vowels, consonants, rhymes, stress, intonation and phonetic symbols.
 * Text-only lessons: no audio assets are required or referenced.
 *
 * Stages only (submit); approval is a reviewer decision.
 */
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import pg from "pg";

const CHECKLIST = JSON.stringify({ accuracy: true, answerKeys: true, rights: true, safeguarding: true, accessibility: true });

const LESSONS = [
  {
    slug: "english-oral-vowels",
    title: "Oral English: Pure Vowels and Diphthongs",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the twelve pure vowels and eight diphthongs of English",
        "Recognise vowels in minimal pairs",
        "Match common spellings to vowel sounds",
      ]},
      { type: "section", heading: "Twenty vowel sounds",
        paras: ["English has twelve pure (monophthong) vowels. Seven are short — /ɪ/ ship, /e/ bed, /æ/ cat, /ʌ/ cup, /ɒ/ cot, /ʊ/ book, /ə/ about — and five are long — /iː/ see, /ɑː/ car, /ɔː/ saw, /uː/ two, /ɜː/ bird.",
                "The eight diphthongs are two vowel qualities gliding within one syllable: /eɪ/ day, /aɪ/ my, /ɔɪ/ boy, /aʊ/ now, /əʊ/ go, /ɪə/ here, /eə/ hair, /ʊə/ tour.",
                "A diphthong is one syllable, not two. The first element is longer and stronger; the second is a glide."] },
      { type: "section", heading: "Minimal pairs",
        paras: ["Minimal pairs differ in one vowel sound only, so they test whether you can hear and produce the contrast: ship/sheep (/ɪ/ vs /iː/), bed/bad (/e/ vs /æ/), full/fool (/ʊ/ vs /uː/), cot/caught (/ɒ/ vs /ɔː/), pull/pool, sit/seat, pen/pan.",
                "In the examination you may be asked which word in a pair contains a given symbol, or which of four words has a different vowel from the others."] },
      { type: "section", heading: "Spelling does not decide the sound",
        paras: ["The same spelling can represent different vowels: 'food' /uː/ and 'foot' /ʊ/; 'put' /ʊ/ and 'but' /ʌ/; 'read' (present) /iː/ and 'read' (past) /e/.",
                "Different spellings can represent the same vowel: 'people', 'key' and 'machine' all have /iː/; 'said', 'bread' and 'friend' have /e/. Learn each word with its sound, not from its letters."] },
      { type: "worked", title: "Which vowel sound is heard in 'people'?", steps: [
        { text: "Say the word: PEO-ple.", math: "\\text{say it aloud}" },
        { text: "The first syllable has the long vowel /iː/, like 'see'.", math: "/iː/" },
      ], answer: "/iː/ — 'people' rhymes with 'sheep' in its first syllable." },
      { type: "worked", title: "Which word contains a diphthong: 'cat', 'boy', 'book' or 'bed'?", steps: [
        { text: "/æ/, /ʊ/ and /e/ are pure vowels.", math: "\\text{pure vowels}" },
        { text: "'Boy' has /ɔɪ/, which glides from /ɔ/ towards /ɪ/.", math: "/ɔɪ/" },
      ], answer: "'Boy' — /bɔɪ/ contains the diphthong /ɔɪ/." },
      { type: "worked", title: "Which of 'sit', 'seat', 'set' and 'sat' has the same vowel as 'ship'?", steps: [
        { text: "'Ship' has the short vowel /ɪ/.", math: "/ɪ/" },
        { text: "'Sit' also has /ɪ/.", math: "/sɪt/" },
      ], answer: "'Sit'." },
      { type: "mistakes", items: [
        { wrong: "Judging the vowel from the spelling", why: "English spelling is not phonetic: 'foot' /ʊ/ vs 'food' /uː/.", right: "Learn the sound with the word." },
        { wrong: "Counting a diphthong as two syllables", why: "A diphthong glides within a single syllable; 'boy' is one syllable.", right: "One syllable." },
        { wrong: "Treating the schwa /ə/ as a full strong vowel", why: "/ə/ occurs only in unstressed syllables and is short and weak.", right: "Schwa = unstressed." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which word contains the vowel /æ/?", options: ["bed", "cat", "cart", "book"], answer: 1,
          explanation: "'Cat' /kæt/ has the short vowel /æ/." },
        { id: "q2", prompt: "Which word contains a diphthong?", options: ["now", "book", "cup", "bed"], answer: 0,
          explanation: "'Now' /naʊ/ contains the diphthong /aʊ/." },
        { id: "q3", prompt: "'Full' and 'fool' differ in which sound?", options: ["a consonant", "no sound", "stress only", "the vowel"], answer: 3,
          explanation: "/fʊl/ vs /fuːl/ — only the vowel differs." },
        { id: "q4", prompt: "The vowel in 'bird' is…", options: ["/ɜː/", "/ɪ/", "/e/", "/æ/"], answer: 0,
          explanation: "'Bird' /bɜːd/ has the long central vowel /ɜː/." },
        { id: "q5", prompt: "Which set pairs a short vowel with a long vowel?", options: ["ship /ə/", "sheep /ɪ/", "seat /iː/", "sit /ɪ/"], answer: 3,
          explanation: "/ɪ/ is short; 'seat' /siːt/ has the long /iː/." },
      ]},
    ],
  },
  {
    slug: "english-oral-consonants",
    title: "Oral English: Consonants and Consonant Clusters",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify the twenty-four English consonants and voiced/voiceless pairs",
        "Read consonant symbols such as /θ/, /ð/, /ʃ/, /tʃ/ and /ŋ/",
        "Pronounce consonant clusters and silent letters",
      ]},
      { type: "section", heading: "Twenty-four consonant sounds",
        paras: ["English has twenty-four consonant sounds. Eight pairs differ only in voicing (the vocal cords vibrate in the second of each pair): /p b/, /t d/, /k g/, /f v/, /θ ð/, /s z/, /ʃ ʒ/, /tʃ dʒ/. The remaining consonants are /h/, /m/, /n/, /ŋ/, /l/, /r/, /w/ and /j/.",
                "Symbols worth memorising: /θ/ for 'th' in think, bath (voiceless); /ð/ for 'th' in this, mother (voiced); /ʃ/ for 'sh' in ship; /ʒ/ for the 's' in vision; /tʃ/ for 'ch' in church; /dʒ/ for 'j' in judge; /ŋ/ for 'ng' in sing; /j/ for 'y' in yes."] },
      { type: "section", heading: "Consonant clusters",
        paras: ["A cluster is two or more consonants together without a vowel between them. Initial clusters: 'street' /str/, 'spring' /spr/, 'play' /pl/, 'three' /θr/. Final clusters: 'asked' /skt/, 'helped' /pt/, 'texts' /ksts/, 'twelfths' /lfθs/.",
                "In speech, do not insert a vowel inside a cluster: 'street' is one syllable, not 'su-tree-ti'. Silent letters are not pronounced: the 'k' in 'knife', the 'w' in 'write', the 'b' in 'debt', the 'l' in 'walk'."] },
      { type: "section", heading: "Sounds, not letters",
        paras: ["The number of letters is not the number of sounds: 'through' has seven letters but three consonant sounds /θ r/ plus one vowel; 'phone' starts with the sound /f/, not /p/; 'cake' ends with /k/, not 'ke'.",
                "In the Test of Orals, you may be asked for the number of consonant sounds in a word, or which word begins with a different consonant from the rest."] },
      { type: "worked", title: "What is the first consonant sound in 'phone'?", steps: [
        { text: "'ph' is pronounced /f/.", math: "/f/" },
      ], answer: "/f/ — 'phone' begins with the same sound as 'fine'." },
      { type: "worked", title: "Which sound is voiced: /θ/ or /ð/?", steps: [
        { text: "/θ/ (think, bath) is voiceless — no vibration of the vocal cords.", math: "\\text{voiceless}" },
        { text: "/ð/ (this, mother) is voiced — the vocal cords vibrate.", math: "\\text{voiced}" },
      ], answer: "/ð/ is voiced." },
      { type: "worked", title: "How many consonant sounds are in 'strengths'?", steps: [
        { text: "Transcribe: /strɛŋθs/.", math: "/strɛŋθs/" },
        { text: "Count consonants: s-t-r-ŋ-θ-s.", math: "6" },
      ], answer: "Six consonant sounds." },
      { type: "mistakes", items: [
        { wrong: "Pronouncing 'three' as 'tree'", why: "/θr/ is different from /tr/: the tongue touches the teeth for /θ/.", right: "Keep /θ/ in clusters." },
        { wrong: "Matching consonants to English letters", why: "Letters and sounds are not one-to-one ('church' has 6 letters but 3 consonant sounds /tʃ/).", right: "Count sounds, not letters." },
        { wrong: "Saying the 'y' in 'yes' is /dʒ/", why: "'Yes' begins with /j/, the palatal glide; /dʒ/ is the first sound of 'jet'.", right: "/j/ = yes." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which word begins with the consonant /θ/?", options: ["think", "this", "tree", "ship"], answer: 0,
          explanation: "'Think' begins with voiceless /θ/; 'this' has /ð/." },
        { id: "q2", prompt: "The first sound of 'judge' is…", options: ["/j/", "/dʒ/", "/ʒ/", "/tʃ/"], answer: 1,
          explanation: "'Judge' is /dʒʌdʒ/." },
        { id: "q3", prompt: "Which pair is a voiced/voiceless pair?", options: ["/m n/", "/p b/", "/l r/", "/w j/"], answer: 1,
          explanation: "/p/ and /b/ are made in the same place; /b/ is voiced." },
        { id: "q4", prompt: "The consonant sound /ŋ/ occurs in…", options: ["no", "sing", "net", "tin"], answer: 1,
          explanation: "'Sing' /sɪŋ/ ends with the velar nasal /ŋ/." },
        { id: "q5", prompt: "How many consonant sounds are in 'texts'?", options: ["3", "4", "5", "6"], answer: 2,
          explanation: "/teksts/ has t, k, s, t, s — five consonant sounds." },
      ]},
    ],
  },
  {
    slug: "english-oral-rhymes",
    title: "Oral English: Rhyme",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Define rhyme and identify rhyming words",
        "Recognise rhyme schemes in short poems",
        "Distinguish rhyme from alliteration and assonance",
      ]},
      { type: "section", heading: "What makes two words rhyme",
        paras: ["Words rhyme when they have the same final stressed vowel and the same consonants after it: cat/hat, see/tree, light/night, remember/September. The sound, not the spelling, decides: 'blue', 'through' and 'too' rhyme; 'love' and 'move' do not.",
                "Perfect rhyme matches from the last stressed vowel to the end. Near (slant) rhyme is a partial match, such as 'sing'/'ring' (perfect) but 'morning'/'singing' (imperfect)."] },
      { type: "section", heading: "Rhyme scheme",
        paras: ["A rhyme scheme records the pattern of end rhymes with letters: a couplet AABB ('Twinkle, twinkle, little star / How I wonder what you are'); alternate rhyme ABAB. To find it, mark the last word of each line and give the same letter to lines that rhyme.",
                "Rhyme relates words within a line (internal rhyme) or at line ends (end rhyme). In the oral test you usually pick the word that rhymes with a given word from four options."] },
      { type: "section", heading: "Rhyme, assonance and alliteration",
        paras: ["Alliteration is the repetition of the same consonant sound at the start of nearby words ('the wild wind whistled'). Assonance is the repetition of the same vowel sound in nearby words ('the light of the fire is a sight').",
                "Assonance is not rhyme: words can share a vowel without sharing the end of the word. Rhyme requires the ending to match too."] },
      { type: "worked", title: "Which word rhymes with 'through': 'blue', 'so' or 'now'?", steps: [
        { text: "'Through' is pronounced /θruː/.", math: "/θruː/" },
        { text: "'Blue' is /bluː/ — same final vowel /uː/ and no consonant after.", math: "/bluː/" },
      ], answer: "'Blue'." },
      { type: "worked", title: "Find the rhyme scheme: 'The dog did bark, / the night was dark; / the moon was bright, / throughout the night.'", steps: [
        { text: "'Bark' rhymes with 'dark' — lines 1 and 2 = a.", math: "a a" },
        { text: "'Bright' rhymes with 'night' — lines 3 and 4 = b.", math: "b b" },
      ], answer: "AABB — a couplet rhyme scheme." },
      { type: "worked", title: "Why do 'cough' and 'plough' NOT rhyme?", steps: [
        { text: "'Cough' ends in /ɒf/.", math: "/kɒf/" },
        { text: "'Plough' ends in /aʊ/.", math: "/plaʊ/" },
      ], answer: "Their final sounds differ (/ɒf/ vs /aʊ/) — spelling similarity is not rhyme." },
      { type: "mistakes", items: [
        { wrong: "Rhyming by spelling", why: "'Love' and 'move' look alike but do not rhyme; 'blue' and 'too' look different but do.", right: "Rhyme by sound." },
        { wrong: "Confusing alliteration with rhyme", why: "Alliteration repeats initial consonants; rhyme matches the ending sounds.", right: "Start vs end." },
        { wrong: "Thinking any two words ending in the same letter rhyme", why: "The whole final sound must match from the stressed vowel.", right: "Match the final stressed vowel onward." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which word rhymes with 'light'?", options: ["night", "lit", "late", "little"], answer: 0,
          explanation: "'Light' and 'night' share the final /aɪt/." },
        { id: "q2", prompt: "A rhyme scheme of ABAB means…", options: ["lines 1 and 2 rhyme", "all lines rhyme", "no lines rhyme", "lines 1 and 3 rhyme, 2 and 4 rhyme"], answer: 3,
          explanation: "ABAB = alternate rhyme." },
        { id: "q3", prompt: "Which pair does NOT rhyme?", options: ["blue / too", "cough / plough", "cat / hat", "see / tree"], answer: 1,
          explanation: "'Cough' /kɒf/ and 'plough' /plaʊ/ do not rhyme despite similar spelling." },
        { id: "q4", prompt: "Repetition of the same consonant at the start of nearby words is…", options: ["assonance", "rhyme", "alliteration", "rhythm"], answer: 2,
          explanation: "Alliteration is initial consonant repetition." },
        { id: "q5", prompt: "Which word rhymes with 'remember'?", options: ["member", "comb", "number", "September"], answer: 3,
          explanation: "'Remember' /rɪˈmɛmbə/ and 'September' /sɛpˈtɛmbə/ share the stressed final /ɛmbə/." },
      ]},
    ],
  },
  {
    slug: "english-oral-stress",
    title: "Oral English: Word Stress and Syllable Structure",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Count syllables in words",
        "Place primary stress correctly in words",
        "Use stress patterns to distinguish nouns from verbs",
      ]},
      { type: "section", heading: "Syllables",
        paras: ["A syllable is a unit of speech containing one vowel sound (alone or with consonants). 'Cat' has one syllable; 'water' has two (wa-ter); 'education' has four (e-du-ca-tion); 'strength' has one.",
                "Silent letters do not add syllables: 'make' is one syllable, 'known' is one, 'chocolate' is usually three but often spoken as two."] },
      { type: "section", heading: "Word stress",
        paras: ["Stress is the extra force given to one syllable: louder, longer and higher in pitch. Mark primary stress with /ˈ/ before the stressed syllable and secondary stress with /ˌ/. Every word of two or more syllables has one strongly stressed syllable.",
                "Many two-syllable words change meaning with stress: 'RE-cord (noun) vs re-CORD (verb); 'PRE-sent (noun) vs pre-SENT (verb); 'OB-ject (noun) vs ob-JECT (verb)."] },
      { type: "section", heading: "Stress rules that help",
        paras: ["Prefixes are usually unstressed: be-'come, a-'gree, re-'main. Nouns usually stress the first syllable; verbs often stress the last.",
                "Suffixes -tion, -sion, -ic, -ical, -ity and -ify take stress on the syllable before them: edu-CA-tion, de-Ci-sion, pho-to-GRAPH-ic, a-BIL-ity. Words ending in -ee, -eer, -ese and -esque stress the final syllable: refu-GEE, engi-NEER, Japa-NESE.",
                "Compound nouns stress the first part: 'FARM-house, 'BLACK-board; compound adjectives and verbs often stress the second: well-'KNOWN, under-'STAND."] },
      { type: "worked", title: "Where is the stress in 'photograph', 'photography' and 'photographic'?", steps: [
        { text: "'Photograph' stresses the first syllable.", math: "\\text{PHO-to-graph}" },
        { text: "'Photography' stresses 'tog'.", math: "\\text{pho-TOG-ra-phy}" },
        { text: "'Photographic' stresses 'graph'.", math: "\\text{pho-to-GRAPH-ic}" },
      ], answer: "PHO-to-graph, pho-TOG-ra-phy, pho-to-GRAPH-ic." },
      { type: "worked", title: "Which syllable is stressed in 'development'?", steps: [
        { text: "Divide: de-vel-op-ment.", math: "4\\text{ syllables}" },
        { text: "Stress falls on the second syllable.", math: "de-VEL-op-ment" },
      ], answer: "de-VEL-op-ment." },
      { type: "worked", title: "Why do 'RE-cord' and 're-CORD' have different meanings?", steps: [
        { text: "The noun stresses the first syllable.", math: "\\text{RE-cord}" },
        { text: "The verb stresses the second.", math: "\\text{re-CORD}" },
      ], answer: "Stress distinguishes the noun (a record) from the verb (to record)." },
      { type: "mistakes", items: [
        { wrong: "Giving every syllable equal force", why: "English is stress-timed: one syllable is strongly stressed and the others are weaker.", right: "One primary stress per word." },
        { wrong: "Counting silent 'e' as a syllable", why: "'Make' has one vowel sound and one syllable.", right: "Count vowel sounds." },
        { wrong: "Assuming English stress is fixed on the first syllable", why: "Stress moves with suffixes and differs between noun and verb forms.", right: "Learn stress with the word family." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "How many syllables are in 'education'?", options: ["2", "3", "4", "5"], answer: 2,
          explanation: "e-du-ca-tion — four syllables." },
        { id: "q2", prompt: "Stress in 'photography' falls on which syllable?", options: ["pho", "tog", "ra", "phy"], answer: 1,
          explanation: "pho-TOG-ra-phy." },
        { id: "q3", prompt: "As a noun, 'present' is stressed on…", options: ["the first syllable", "the second syllable", "both", "neither"], answer: 0,
          explanation: "'PRE-sent is the noun; pre-SENT is the verb." },
        { id: "q4", prompt: "Words ending in -eer usually have stress on the…", options: ["first syllable", "last syllable", "second syllable", "penultimate syllable"], answer: 1,
          explanation: "engi-NEER, mountai-NEER — final stress." },
        { id: "q5", prompt: "How many syllables are in 'strength'?", options: ["1", "2", "3", "4"], answer: 0,
          explanation: "/strɛŋθ/ has one vowel sound, so one syllable." },
      ]},
    ],
  },
  {
    slug: "english-oral-intonation",
    title: "Oral English: Emphatic Stress and Intonation",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Identify which word carries emphatic stress in a sentence",
        "Match emphatic stress to the meaning or question it answers",
        "Use falling and rising intonation for statements, questions and commands",
      ]},
      { type: "section", heading: "Emphatic stress",
        paras: ["Emphatic stress is the extra force placed on a word to highlight it or contrast it with another. In 'I said the BOY, not the girl', the stressed word is 'boy' because the speaker is correcting that piece of information.",
                "The stressed word answers the likely question: 'The BOY came yesterday' answers 'Who came yesterday?'; 'The boy came YESTERDAY' answers 'When did the boy come?'; 'The boy CAME yesterday' answers 'Did the boy come?'."] },
      { type: "section", heading: "Sentence stress",
        paras: ["In ordinary speech, content words (nouns, main verbs, adjectives, adverbs, question words) are stressed, while function words (articles, prepositions, auxiliary verbs, pronouns) are weak: 'The 'BOY 'CAME 'YESterday.",
                "Emphatic stress overrides this pattern: any word, even a preposition, can be stressed for contrast ('He put it ON the table, not under it')."] },
      { type: "section", heading: "Intonation",
        paras: ["Intonation is the rise and fall of the voice across a sentence. Falling tone (↘) is used for statements, commands and wh-questions: 'Close the door ↘'; 'Where are you going ↘'.",
                "Rising tone (↗) is used for yes/no questions, requests and uncertainty: 'Are you coming ↗?'. A fall-rise tone often signals surprise or polite doubt."] },
      { type: "worked", title: "Which word is emphasised to answer 'Did Ada buy the book?'", steps: [
        { text: "The question asks whether she bought it.", math: "\\text{yes/no}" },
        { text: "Stress the verb 'bought'.", math: "\\text{Ada BOUGHT the book}" },
      ], answer: "'Bought' — 'Ada BOUGHT the book.'" },
      { type: "worked", title: "What is the speaker contrasting: 'I want a RED pen, not a blue one'?", steps: [
        { text: "'Red' carries the stress.", math: "\\text{RED}" },
        { text: "The contrast is with 'blue' — the colour.", math: "\\text{contrast}" },
      ], answer: "The colour of the pen — 'red', contrasting with 'blue'." },
      { type: "worked", title: "Which sentence uses a rising tone: 'Where do you live?' or 'Do you live here?'", steps: [
        { text: "A wh-question normally falls.", math: "\\text{falling}" },
        { text: "A yes/no question normally rises.", math: "\\text{rising}" },
      ], answer: "'Do you live here?' — a yes/no question takes a rising tone." },
      { type: "mistakes", items: [
        { wrong: "Stressing articles and prepositions in ordinary speech", why: "Function words are weak in normal speech; stressing them suggests contrast.", right: "Stress content words." },
        { wrong: "Using a rising tone for a statement", why: "Statements normally end with a falling tone; a rise sounds like a question or doubt.", right: "Statement = falling." },
        { wrong: "Thinking emphatic stress is only about loudness", why: "It also involves length and pitch; the stressed word is louder, longer and higher.", right: "Loud, long, high." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "Which word is stressed to answer 'Who broke the cup?' — 'Tunde broke the cup.'", options: ["broke", "Tunde", "the", "cup"], answer: 1,
          explanation: "The answer identifies the doer, so 'Tunde' is stressed." },
        { id: "q2", prompt: "'She came YESTERDAY.' This answer responds to…", options: ["Who came?", "When did she come?", "Did she come?", "Where did she go?"], answer: 1,
          explanation: "Stress on 'yesterday' answers a question about time." },
        { id: "q3", prompt: "Which sentence would normally use a rising intonation?", options: ["Shut the door.", "You are late.", "Are you ready?", "Who is there?"], answer: 2,
          explanation: "Yes/no questions typically rise." },
        { id: "q4", prompt: "In 'I wrote the letter, not the report', the stressed word is…", options: ["wrote", "letter", "the", "not"], answer: 1,
          explanation: "'Letter' contrasts with 'report'." },
        { id: "q5", prompt: "In normal speech, which word is unstressed?", options: ["beautiful", "quickly", "the", "teacher"], answer: 2,
          explanation: "Articles are function words and are usually unstressed." },
      ]},
    ],
  },
  {
    slug: "english-oral-phonetic-symbols",
    title: "Oral English: Phonetic Symbols and Transcription",
    examTracks: ["waec"],
    blocks: [
      { type: "objectives", items: [
        "Read English phonetic (IPA) symbols",
        "Transcribe simple words into phonemic script",
        "Interpret stress marks and vowel-length marks",
      ]},
      { type: "section", heading: "One symbol, one sound",
        paras: ["Phonetic symbols are written between slashes: / / for a phonemic transcription. Each symbol represents one sound, whatever the spelling: 'school' is /skuːl/ and 'phone' is /fəʊn/.",
                "The mark /ː/ lengthens a vowel (/iː/, /ɑː/, /ɔː/, /uː/, /ɜː/). Stress marks are /ˈ/ before the main stressed syllable and /ˌ/ before a secondary one: /ˈwɔːtə/: primary stress on the first syllable."] },
      { type: "section", heading: "Symbols to know",
        paras: ["Vowels: /ɪ æ e ʌ ɒ ʊ ə/ (short) and /iː ɑː ɔː uː ɜː/ (long); diphthongs /eɪ aɪ ɔɪ aʊ əʊ ɪə eə ʊə/. Consonants: /θ/ think, /ð/ this, /ʃ/ she, /ʒ/ vision, /tʃ/ church, /dʒ/ judge, /ŋ/ sing, /j/ yes, /w/ wet.",
                "A word's transcription includes every sound in order; letters that are silent in ordinary spelling do not appear: 'know' /nəʊ/, 'knife' /naɪf/."] },
      { type: "section", heading: "Reading a transcription",
        paras: ["Split the transcription into syllables at the dots or stress marks: /ˌɪn.fəˈmeɪ.ʃən/ → 'information' (in-for-MA-tion). Count vowels to count syllables, and match the symbols to sounds before guessing the word.",
                "Questions usually ask: which word is transcribed as /…/; which is the correct transcription of a word; which symbol represents a given sound."] },
      { type: "worked", title: "Transcribe 'school'", steps: [
        { text: "'sch' = /sk/, 'oo' = /uː/, 'l' = /l/.", math: "/skuːl/" },
      ], answer: "/skuːl/." },
      { type: "worked", title: "Which word is /ˌɪn.fəˈmeɪ.ʃən/?", steps: [
        { text: "Unstressed in-; main stress /meɪ/.", math: "\\text{information}" },
      ], answer: "Information." },
      { type: "worked", title: "Transcribe 'judge'", steps: [
        { text: "'j' = /dʒ/, 'u' = /ʌ/, 'dge' = /dʒ/.", math: "/dʒʌdʒ/" },
      ], answer: "/dʒʌdʒ/." },
      { type: "mistakes", items: [
        { wrong: "Reading IPA letters as ordinary spelling", why: "/ʃ/ is 'sh', not 's' + 'h'; /j/ is 'y' in yes, not 'j'.", right: "Learn the symbol-to-sound map." },
        { wrong: "Forgetting stress marks", why: "/ˈprezənt/ and /prɪˈzent/ are different words (noun vs verb).", right: "Check the mark." },
        { wrong: "Adding sounds for silent letters", why: "'Knife' is /naɪf/ — the 'k' is not pronounced.", right: "Transcribe sounds only." },
      ]},
      { type: "practice", questions: [
        { id: "q1", prompt: "The transcription /ʃɪp/ represents…", options: ["ship", "sheep", "sip", "chip"], answer: 0,
          explanation: "/ʃ/ = sh, /ɪ/ = short i, /p/ = p — ship." },
        { id: "q2", prompt: "The symbol /ŋ/ represents the sound at the end of…", options: ["fine", "sing", "sit", "six"], answer: 1,
          explanation: "'Sing' ends with /ŋ/." },
        { id: "q3", prompt: "The transcription /naɪf/ represents…", options: ["knife", "night", "life", "nice"], answer: 0,
          explanation: "Silent 'k' and 'e': /naɪf/ is knife." },
        { id: "q4", prompt: "In /ˈwɔːtə/, the mark /ˈ/ shows…", options: ["a long vowel", "primary stress", "a diphthong", "a voiced consonant"], answer: 1,
          explanation: "/ˈ/ marks primary stress on the following syllable." },
        { id: "q5", prompt: "Which symbol represents the vowel in 'bird'?", options: ["/ɜː/", "/ɒ/", "/æ/", "/ʊ/"], answer: 0,
          explanation: "'Bird' /bɜːd/ has the long central vowel /ɜː/." },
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
      notes: "Oral English: phonetic symbol work, minimal pairs, stress and intonation, explained practice. Text-based; no audio.",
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
