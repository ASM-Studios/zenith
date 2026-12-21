import type { WeatherCondition } from '@zenith/core';
import type { IconName } from './icon-shapes.ts';

const icons: Record<WeatherCondition, IconName> = {
  clear: 'sun',
  'mostly-clear': 'cloud-sun',
  'partly-cloudy': 'cloud-sun',
  cloudy: 'cloud',
  fog: 'cloud-fog',
  drizzle: 'cloud-drizzle',
  rain: 'cloud-rain',
  'heavy-rain': 'cloud-rain',
  'freezing-rain': 'cloud-sleet',
  sleet: 'cloud-sleet',
  snow: 'cloud-snow',
  'rain-showers': 'cloud-rain',
  'snow-showers': 'cloud-snow',
  thunderstorm: 'cloud-lightning',
};

export function conditionIcon(condition: string): IconName {
  return (icons as Partial<Record<string, IconName>>)[condition] ?? 'cloud';
}
