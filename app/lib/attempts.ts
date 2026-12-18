"use client";

import { appendAttempt, bestAttempt, type Attempt } from "./attempt-record.mjs";

export type { Attempt };

const KEY = "alice.attempts.v1";

export function readAttempts(): Attempt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Save one finished sitting on this device only. Nothing is sent anywhere. */
export function recordAttempt(attempt: Omit<Attempt, "percent"> & { percent?: number }) {
  try {
    const next = appendAttempt(readAttempts(), attempt);
    window.localStorage.setItem(KEY, JSON.stringify(next));
    return next;
  } catch {
    return readAttempts();
  }
}

export function previousBest(subject: string, preview: boolean): Attempt | null {
  return bestAttempt(readAttempts(), subject, preview);
}

export function lastAttempt(subject: string, preview: boolean): Attempt | null {
  return readAttempts().find((a) => a.subject === subject && Boolean(a.preview) === Boolean(preview)) ?? null;
}
