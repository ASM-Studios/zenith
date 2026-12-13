import { IndicatorSchema } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import type { Place } from '../location/place.ts';
import { fetchSpaceReading } from './space-reading.ts';

export function indicatorPath({ latitude, longitude }: Pick<Place, 'latitude' | 'longitude'>): string {
  return `/api/indicator?latitude=${latitude}&longitude=${longitude}`;
}

export function loadIndicator(api: Pick<ApiClient, 'get'>, place: Pick<Place, 'latitude' | 'longitude'>) {
  return fetchSpaceReading(api, indicatorPath(place), IndicatorSchema);
}
