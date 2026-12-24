import { IndicatorSchema, ProviderAttributionSchema } from '@zenith/core';
import { z } from 'zod';
import { api } from '../../api/api.ts';
import type { WeatherLocation } from '../weather/weather-location.ts';
import { parseSpaceReading } from './space-reading.ts';

const SpaceProviderSchema = z.object({ spaceProvider: z.object({ attribution: ProviderAttributionSchema }) });

export function indicatorPath({ latitude, longitude }: Pick<WeatherLocation, 'latitude' | 'longitude'>): string {
  return `/api/indicator?latitude=${latitude}&longitude=${longitude}`;
}

export function parseIndicator(body: unknown) {
  const { reading, data: hours } = parseSpaceReading(body, IndicatorSchema);
  const { spaceProvider } = SpaceProviderSchema.parse(body);
  return { reading, data: { hours, spaceAttribution: spaceProvider.attribution } };
}

export function loadIndicator(location: Pick<WeatherLocation, 'latitude' | 'longitude'>) {
  return api.get(indicatorPath(location), parseIndicator);
}
