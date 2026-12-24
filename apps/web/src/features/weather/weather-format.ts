export type CompassPoint = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

const COMPASS_POINTS: readonly CompassPoint[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
const SECTOR_DEGREES = 45;
const FULL_TURN_DEGREES = 360;

function unit(value: number, language: string, name: string, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat(language, { style: 'unit', unit: name, maximumFractionDigits }).format(value);
}

export function optional<T>(value: number | null, format: (value: number) => T): T | null {
  return value === null ? null : format(value);
}

export function formatTemperature(celsius: number, language: string, maximumFractionDigits = 0): string {
  return unit(celsius, language, 'celsius', maximumFractionDigits);
}

export function formatSpeed(kmh: number, language: string): string {
  return unit(kmh, language, 'kilometer-per-hour');
}

export function formatMillimeters(mm: number, language: string): string {
  return unit(mm, language, 'millimeter', 1);
}

export function formatDistance(meters: number, language: string): string {
  return meters >= 1000 ? unit(meters / 1000, language, 'kilometer') : unit(meters, language, 'meter');
}

export function formatPercent(percent: number, language: string): string {
  return new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(percent / 100);
}

export function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(value);
}

export function formatDecimal(value: number, language: string, maximumFractionDigits = 1): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits }).format(value);
}

export function formatTime(instant: Date | string, language: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(language, {
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone,
  }).format(new Date(instant));
}

export function formatHour(instant: string, language: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(language, { weekday: 'short', hour: '2-digit', timeZone }).format(new Date(instant));
}

export function formatHourMinute(instant: string, language: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(language, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone,
  }).format(new Date(instant));
}

export function formatWeekday(instant: string, language: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(language, { weekday: 'short', timeZone }).format(new Date(instant));
}

export function formatDay(date: string, language: string): string {
  return new Intl.DateTimeFormat(language, {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export function compassPoint(degrees: number): CompassPoint {
  const normalized = ((degrees % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES;
  const sector = Math.round(normalized / SECTOR_DEGREES) % COMPASS_POINTS.length;
  return COMPASS_POINTS[sector] ?? 'N';
}
