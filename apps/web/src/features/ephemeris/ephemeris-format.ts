export function formatClock(instant: Date, language: string, timeZone: string): string {
  return new Intl.DateTimeFormat(language, { hour: '2-digit', minute: '2-digit', timeZone }).format(instant);
}

export function formatHourTick(instant: number, language: string, timeZone: string): string {
  return new Intl.DateTimeFormat(language, { hour: 'numeric', timeZone }).format(instant);
}

export function formatClockList(instants: readonly Date[], language: string, timeZone: string): string | null {
  if (instants.length === 0) return null;
  return instants.map((instant) => formatClock(instant, language, timeZone)).join(', ');
}

export function formatAltitude(degrees: number, language: string): string {
  return new Intl.NumberFormat(language, {
    style: 'unit',
    unit: 'degree',
    unitDisplay: 'narrow',
    maximumFractionDigits: 1,
  }).format(degrees);
}

export function formatIllumination(fraction: number, language: string): string {
  return new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(fraction);
}

export function formatDateTime(instant: Date, language: string, timeZone: string): string {
  return new Intl.DateTimeFormat(language, { dateStyle: 'medium', timeStyle: 'short', timeZone }).format(instant);
}
