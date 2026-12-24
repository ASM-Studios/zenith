import { bestHour, type IndicatorHour } from '@zenith/core';
import { formatDecimal, formatInstant } from './space-format.ts';

export type IndicatorBar = { time: string; visibilityPercent: number; auroraScore: number | null };

const NO_DATA = 'No data';
const LEGEND =
  'Tall bars show how much of the sky is usable once clouds, Sun, Moon and city lights are counted. The narrow bar is the aurora score, given only for the hours covered by the NOAA forecast.';

function percent(value: number | null): string {
  return value === null ? NO_DATA : `${formatDecimal(value)} %`;
}

export function indicatorSummary(hours: readonly IndicatorHour[]): string {
  const best = bestHour(hours);
  return best
    ? `Best sky: ${formatInstant(best.time)}, ${percent(best.visibilityPercent)} of the sky usable.`
    : 'No usable dark sky in the next 48 hours.';
}

export function indicatorBars(hours: readonly IndicatorHour[]): IndicatorBar[] {
  return hours.map((hour) => ({
    time: hour.time,
    visibilityPercent: hour.visibilityPercent ?? 0,
    auroraScore: hour.auroraScore,
  }));
}

export function indicatorRows(hours: readonly IndicatorHour[]): string[] {
  return hours.map(
    (hour) =>
      `${formatInstant(hour.time)}: sky ${percent(hour.visibilityPercent)}, aurora ${percent(hour.auroraScore)}`,
  );
}

export function indicatorLabel(hours: readonly IndicatorHour[]): string {
  return `Hourly aurora chances. ${indicatorSummary(hours)} ${LEGEND}`;
}

export const indicatorLegend = LEGEND;

export function indicatorCredits(weatherName: string, spaceName: string): string[] {
  return [
    `Source: ${weatherName}`,
    `Aurora: ${spaceName}`,
    'Light pollution: Earth Observation Group, Colorado School of Mines (CC BY 4.0), modified. Skyglow model: Duriscoe et al. (2018).',
  ];
}
