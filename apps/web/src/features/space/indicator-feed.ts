import { IndicatorSchema } from '@zenith/core';
import type { WeatherLocation } from '../weather/weather-location.ts';
import { fetchSpaceReading } from './space-reading.ts';

export function indicatorPath({ latitude, longitude }: Pick<WeatherLocation, 'latitude' | 'longitude'>): string {
  return `/api/indicator?latitude=${latitude}&longitude=${longitude}`;
}

export function loadIndicator(location: Pick<WeatherLocation, 'latitude' | 'longitude'>) {
  return fetchSpaceReading(indicatorPath(location), IndicatorSchema);
}
