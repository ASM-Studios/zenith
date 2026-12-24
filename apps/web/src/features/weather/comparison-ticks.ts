import { dayMarkers } from './hourly-days.ts';
import { formatHourMinute } from './weather-format.ts';

const TICK_HOURS = 6;

export interface TimeTick {
  time: number;
  hour: string;
  day: string | null;
}

export function timeTicks(hours: readonly number[], language: string, timeZone: string): TimeTick[] {
  const labelled = hours
    .map((time) => ({ time, hour: formatHourMinute(new Date(time).toISOString(), language, timeZone) }))
    .filter(({ hour }) => Number.parseInt(hour, 10) % TICK_HOURS === 0);
  const days = dayMarkers(
    labelled.map(({ time }) => new Date(time).toISOString()),
    language,
    timeZone,
  );
  return labelled.map(({ time, hour }, index) => ({ time, hour, day: days[index] ?? null }));
}
