import { fromLocalInputValue, toLocalInputValue } from '@zenith/core';

export type TimeEntry = { text: string; instant: Date; valid: boolean };

export const formatTimeEntry = (instant: Date, timeZone: string): string =>
  toLocalInputValue(instant, timeZone).replace('T', ' ');

export const enterTime = (text: string, current: Date, timeZone: string): TimeEntry => {
  const parsed = fromLocalInputValue(text.trim().replace(/\s+/, 'T'), timeZone);
  return { text, instant: parsed ?? current, valid: parsed !== null };
};

export const isEntryFor = (entry: TimeEntry | null, instant: Date): entry is TimeEntry =>
  entry !== null && entry.instant.getTime() === instant.getTime();
