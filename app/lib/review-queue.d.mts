export interface QueueFlag { code: string; label: string }
export interface QueueLessonLike {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  blocks?: any[] | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  questions?: any[] | null;
}
export function lessonFlags(draft: QueueLessonLike | null | undefined): QueueFlag[];
export const FLAG_LABELS: Readonly<Record<string, string>>;
export const QUEUE_FILTERS: Readonly<{ state: readonly string[]; flag: readonly string[] }>;
export function normaliseFilters(params: Record<string, unknown> | null | undefined): { state: string; flag: string; subject: string; q: string };
export function filterReviewQueue<T extends { state: string; subject: string; title: string; summary: string; id: string; flags: QueueFlag[] }>(items: T[], params: Record<string, unknown> | null | undefined): T[];
export function queueSummary(items: { state: string; flags: QueueFlag[] }[]): { total: number; submitted: number; approved: number; flagged: number };
