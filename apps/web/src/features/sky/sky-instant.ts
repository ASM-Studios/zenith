import { localDay, localTime, zonedInstant } from '../ephemeris/zoned-day.ts';

const LOCAL_INPUT_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?$/;

export function toLocalInputValue(instant: Date, timeZone: string): string {
  return `${localDay(instant, timeZone)}T${localTime(instant, timeZone)}`;
}

export function fromLocalInputValue(value: string, timeZone: string): Date | null {
  if (!LOCAL_INPUT_PATTERN.test(value)) return null;
  const wallClock = value.length === 16 ? `${value}:00` : value;
  const parsed = Date.parse(`${wallClock}Z`);
  const isRealWallClock = !Number.isNaN(parsed) && new Date(parsed).toISOString().startsWith(wallClock);
  return isRealWallClock ? zonedInstant(parsed, timeZone) : null;
}
