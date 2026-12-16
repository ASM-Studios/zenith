import { dayBounds, localMidnight } from '../time-zone/zoned-day.ts';

const HOUR_MS = 3_600_000;

export type WindowMode = 'fixed' | 'rolling';

export type SkyWindow = { from: Date; to: Date; reference: Date };

export function referenceInstant(day: string, timeZone: string, now: Date): Date {
  const { from, to } = dayBounds(day, timeZone);
  if (now >= from && now < to) return now;
  return new Date(localMidnight(day, timeZone).getTime() + 12 * HOUR_MS);
}

export function skyWindow(mode: WindowMode, day: string, timeZone: string, now: Date): SkyWindow {
  if (mode === 'rolling') return { from: now, to: new Date(now.getTime() + 24 * HOUR_MS), reference: now };
  const { from, to } = dayBounds(day, timeZone);
  return { from, to, reference: referenceInstant(day, timeZone, now) };
}
