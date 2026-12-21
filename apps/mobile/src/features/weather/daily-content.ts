import type { DailyForecast } from '@zenith/core';
import { conditionIcon } from './condition-icons.ts';
import type { IconName } from './icon-shapes.ts';
import { formatDay, formatDegrees } from './weather-format.ts';

export const DAILY_COUNT = 7;

export type DailyRow = {
  key: string;
  day: string;
  icon: IconName;
  min: string;
  max: string;
  barStart: number;
  barEnd: number;
  rain: string | null;
};

export function dailyRows(data: DailyForecast[]): DailyRow[] {
  const days = data.slice(0, DAILY_COUNT);
  const low = Math.min(...days.map((day) => day.temperatureMinCelsius));
  const span = Math.max(...days.map((day) => day.temperatureMaxCelsius)) - low;
  const position = (celsius: number) => (span === 0 ? 0 : (celsius - low) / span);
  return days.map((day) => ({
    key: day.date,
    day: formatDay(day.date),
    icon: conditionIcon(day.condition),
    min: formatDegrees(day.temperatureMinCelsius),
    max: formatDegrees(day.temperatureMaxCelsius),
    barStart: position(day.temperatureMinCelsius),
    barEnd: span === 0 ? 1 : position(day.temperatureMaxCelsius),
    rain:
      day.precipitationProbabilityMaxPercent === null ? null : `${Math.round(day.precipitationProbabilityMaxPercent)}%`,
  }));
}
