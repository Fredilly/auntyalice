const youtubeHosts = new Set(["youtube.com", "www.youtube.com", "m.youtube.com"]);
const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
export const examTracks = Object.freeze(["jamb", "waec", "neco", "bece", "common-entrance"]);
export const workspaceUnavailable = "The teacher workspace is not configured yet.";

export function extractYouTubeId(value) {
  if (typeof value !== "string" || !/^https:\/\//i.test(value.trim())) return null;
  let url;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.hash) {
    return null;
  }

  // Allow only the share/tracking and timestamp parameters used by YouTube.
  const allowedParams = ["si", "t", "feature"];
  let id;
  if (youtubeHosts.has(url.hostname) && url.pathname === "/watch") {
    allowedParams.push("v");
    id = url.searchParams.get("v");
  } else if (youtubeHosts.has(url.hostname)) {
    id = /^\/shorts\/([^/]+)\/?$/.exec(url.pathname)?.[1];
  } else if (url.hostname === "youtu.be") {
    id = /^\/([^/]+)\/?$/.exec(url.pathname)?.[1];
  }
  const keys = [...url.searchParams.keys()];
  if (new Set(keys).size !== keys.length || keys.some(key => !allowedParams.includes(key))) {
    return null;
  }
  for (const [key, parameter] of url.searchParams) {
    if (key !== "v" && !/^[A-Za-z0-9_-]+$/.test(parameter)) return null;
  }
  return typeof id === "string" && id.length === 11 && videoIdPattern.test(id) ? id : null;
}

const cleanText = value => typeof value === "string" ? value.trim() : "";

/**
 * Two different questions: may this draft be *stored*, and is it *ready to publish*.
 * Creation only needs a title, a slug, a track and a subject — demanding written notes and
 * a practice question before the editor has opened made creating a lesson impossible.
 * Submission still passes `{ requireComplete: true }`, which is the default.
 */
const subjectPattern = /^(mathematics|english|biology|chemistry|physics)$/;

export function validateDraft(input, { requireComplete = true } = {}) {
  const title = cleanText(input?.title);
  const slug = cleanText(input?.slug);
  const notes = cleanText(input?.notes);
  const tracks = input?.examTracks;
  // `youtubeUrl` was silently ignored before: a caller sending it got videoId=null
  // with no error. Accept it as an alias so the field name cannot silently drop data.
  const videoUrl = cleanText(input?.videoUrl ?? input?.youtubeUrl);
  const videoId = extractYouTubeId(videoUrl);
  const errors = {};
  const field = (name, message) => { errors[name] = message; };
  const subject = cleanText(input?.subject) || null;
  if (subject && !subjectPattern.test(subject)) field("subject", "Choose a known subject.");

  if (!title) field("title", "Enter a lesson title.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    field("slug", "Enter a slug using lowercase letters, numbers and single hyphens.");
  }
  if (!Array.isArray(tracks) || !tracks.every(track => examTracks.includes(track)) ||
      new Set(tracks).size !== tracks.length) {
    field("examTracks", "Choose exam tracks from the list.");
  }
  if ((videoUrl && !videoId) || (input?.videoUrl != null && typeof input.videoUrl !== "string")) {
    field("videoUrl", "Enter a valid HTTPS YouTube watch, Shorts or share URL.");
  }
  if (requireComplete && !notes) field("notes", "Enter written lesson notes.");

  const questions = [];
  const ids = new Set();
  if (!Array.isArray(input?.questions) || input.questions.length === 0) {
    if (requireComplete) field("questions", "Add at least one practice question.");
  } else {
    for (const [index, question] of input.questions.entries()) {
      const path = `questions.${index}`;
      const label = `Question ${index + 1}`;
      const id = cleanText(question?.id);
      const prompt = cleanText(question?.prompt);
      const explanation = cleanText(question?.explanation);
      const options = Array.isArray(question?.options) ? question.options.map(cleanText) : [];
      const answer = question?.answer;
      if (!id || ids.has(id)) field(path, `${label} needs a unique ID.`);
      ids.add(id);
      if (!prompt) field(`${path}.prompt`, `${label} needs a prompt.`);
      if (options.length < 2 || !options.every(Boolean) || new Set(options).size !== options.length) {
        field(`${path}.options`, `${label} needs at least two distinct, non-empty options.`);
      }
      if (!Number.isInteger(answer) || answer < 0 || answer >= options.length) {
        field(`${path}.answer`, `Choose exactly one correct answer for question ${index + 1}.`);
      }
      if (!explanation) field(`${path}.explanation`, `${label} needs an explanation.`);
      questions.push({ id, prompt, options, answer, explanation });
    }
  }

  // structured lesson body: objectives, sections, figures, worked examples, mistakes
  const blocks = [];
  if (input?.blocks != null) {
    if (!Array.isArray(input.blocks)) {
      field("blocks", "Lesson content must be a list of blocks.");
    } else {
      const allowed = new Set(["objectives", "section", "figure", "worked", "mistakes", "practice"]);
      for (const [index, block] of input.blocks.entries()) {
        if (!allowed.has(block?.type)) { field(`blocks.${index}`, "Unknown block type."); continue; }
        if (block.type === "figure" && !cleanText(block.svg)) { field(`blocks.${index}.svg`, "Add a diagram."); continue; }
        const nonempty = value => typeof value === "string" && Boolean(value.trim());
        const list = (value, check) => Array.isArray(value) && value.length > 0 && value.every(check);
        const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
        const optionalText = value => value === undefined || typeof value === "string";
        const checks = {
          objectives: () => list(block.items, nonempty),
          section: () => nonempty(block.heading) && list(block.paras, nonempty) && optionalText(block.math) && optionalText(block.note),
          figure: () => nonempty(block.caption),
          worked: () => nonempty(block.title) && nonempty(block.answer) && list(block.steps, step => record(step) && nonempty(step.text) && optionalText(step.math)),
          mistakes: () => list(block.items, item => record(item) && nonempty(item.wrong) && nonempty(item.why) && nonempty(item.right)),
          practice: () => list(block.questions, question => record(question) && nonempty(question.id) && nonempty(question.prompt) && nonempty(question.explanation) && list(question.options, nonempty) && question.options.length >= 2 && new Set(question.options.map(cleanText)).size === question.options.length && Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length),
        };
        if (!checks[block.type]()) {
          field(`blocks.${index}`, "Complete all required content fields with valid values.");
          continue;
        }
        blocks.push(block);
      }
    }
  }

  return Object.keys(errors).length
    ? { ok: false, errors }
    : { ok: true, draft: { title, slug, subject, examTracks: tracks, videoId, notes, questions, blocks } };
}

export function validateSyllabusMappings(input, tracks) {
  if (!Array.isArray(input)) return null;
  const mappings = [];
  const seen = new Set();
  for (const entry of input) {
    const exam = entry?.exam;
    const syllabusEdition = cleanText(entry?.syllabusEdition);
    const objectiveReference = cleanText(entry?.objectiveReference);
    const sourceUrl = cleanText(entry?.sourceUrl);
    const url = URL.canParse(sourceUrl) ? new URL(sourceUrl) : null;
    const key = JSON.stringify([exam, syllabusEdition, objectiveReference]);
    if (!tracks.includes(exam) || !syllabusEdition || !objectiveReference ||
        !sourceUrl.startsWith("https://") || !url || url.username || url.password || seen.has(key)) {
      return null;
    }
    seen.add(key);
    mappings.push({ exam, syllabusEdition, objectiveReference, sourceUrl });
  }
  return mappings;
}
