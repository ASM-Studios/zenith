import { formatWeekday } from './weather-format.ts';

export function dayMarkers(times: readonly string[], language: string, timeZone?: string): (string | null)[] {
  const weekdays = times.map((time) => formatWeekday(time, language, timeZone));
  return weekdays.map((weekday, index) => (weekday === weekdays[index - 1] ? null : weekday));
}
