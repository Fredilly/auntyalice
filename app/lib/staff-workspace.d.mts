export const examTracks: readonly ["jamb", "waec", "neco", "bece", "common-entrance"];
export const workspaceUnavailable: string;
export type ExamTrack = typeof examTracks[number];

export interface PracticeQuestion {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
}

/** Structured lesson body. Keys differ per block type; the renderer owns the detail. */
export type LessonBlockType = "objectives" | "section" | "figure" | "worked" | "mistakes" | "practice";
export interface LessonBlock {
  type: LessonBlockType;
  heading?: string;
  title?: string;
  items?: unknown[];
  paras?: string[];
  math?: string;
  note?: string;
  svg?: string;
  caption?: string;
  steps?: unknown[];
  answer?: string;
  questions?: PracticeQuestion[];
}

export interface LessonDraft {
  title: string;
  slug: string;
  subject?: "mathematics" | "english" | "biology" | "chemistry" | "physics" | null;
  examTracks: ExamTrack[];
  videoId: string | null;
  notes: string;
  questions: PracticeQuestion[];
  blocks?: LessonBlock[];
}

export function extractYouTubeId(value: unknown): string | null;
export function validateDraft(input: unknown, options?: { requireComplete?: boolean }):
  | { ok: true; draft: LessonDraft }
  | { ok: false; errors: Record<string, string> };

export interface SyllabusMapping {
  exam: ExamTrack;
  syllabusEdition: string;
  objectiveReference: string;
  sourceUrl: string;
}

export function validateSyllabusMappings(input: unknown, tracks: ExamTrack[]): SyllabusMapping[] | null;
