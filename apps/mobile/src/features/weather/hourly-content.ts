import type { HourlyForecast } from '@zenith/core';
import { conditionIcon } from './condition-icons.ts';
import type { IconName } from './icon-shapes.ts';
import { formatDegrees } from './weather-format.ts';

export const HOURLY_COUNT = 48;

export const HOURLY_TITLE = `Next ${HOURLY_COUNT} hours (UTC)`;

export type HourlyCard = {
  key: string;
  hour: string;
  icon: IconName;
  temperature: string;
  rain: string | null;
  now: boolean;
};

export function hourlyCards(data: HourlyForecast[]): HourlyCard[] {
  return data.slice(0, HOURLY_COUNT).map((hour, index) => ({
    key: hour.time,
    hour: index === 0 ? 'Now' : `${new Date(hour.time).getUTCHours()}h`,
    icon: conditionIcon(hour.condition),
    temperature: formatDegrees(hour.temperatureCelsius),
    rain: hour.precipitationProbabilityPercent === null ? null : `${Math.round(hour.precipitationProbabilityPercent)}%`,
    now: index === 0,
  }));
}
