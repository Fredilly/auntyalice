export type Attempt = { subject: string; total: number; correct: number; percent: number; preview: boolean; at: number };
export const MAX_ATTEMPTS: number;
export function appendAttempt(list: Attempt[] | null | undefined, attempt: Partial<Attempt>, max?: number): Attempt[];
export function bestAttempt(list: Attempt[] | null | undefined, subject: string, preview?: boolean): Attempt | null;
