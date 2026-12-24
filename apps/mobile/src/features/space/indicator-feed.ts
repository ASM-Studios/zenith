import { IndicatorSchema, ProviderAttributionSchema } from '@zenith/core';
import { z } from 'zod';
import type { ApiClient } from '../../api/client.ts';
import type { Place } from '../location/place.ts';
import { parseSpaceReading } from './space-reading.ts';

export function indicatorPath({ latitude, longitude }: Pick<Place, 'latitude' | 'longitude'>): string {
  return `/api/indicator?latitude=${latitude}&longitude=${longitude}`;
}

const SpaceProviderSchema = z.object({ spaceProvider: z.object({ attribution: ProviderAttributionSchema }) });

export function parseIndicator(body: unknown) {
  const reading = parseSpaceReading(body, IndicatorSchema);
  const { spaceProvider } = SpaceProviderSchema.parse(body);
  return { ...reading, data: { hours: reading.data, spaceAttributionName: spaceProvider.attribution.name } };
}

export function loadIndicator(api: Pick<ApiClient, 'get'>, place: Pick<Place, 'latitude' | 'longitude'>) {
  return api.get(indicatorPath(place), parseIndicator);
}
