export type DayActivity = { answered: number; correct: number };
export const DAILY_GOAL: number;
export function dayKey(date?: Date): string;
export function withActivity(days: Record<string, DayActivity> | undefined, at: number, results: { correct: boolean }[]): Record<string, DayActivity>;
export function dailySummary(days: Record<string, DayActivity> | undefined, now?: Date, goal?: number): { today: number; todayCorrect: number; goal: number; met: boolean; percent: number; streak: number };
