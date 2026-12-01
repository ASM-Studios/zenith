import { ProviderAttributionSchema, type GeoPoint, type WeatherDataType } from '@zenith/core';
import { z } from 'zod';
import type { RemoteReadings } from '../../ports/remote-readings.ts';
import { WEATHER_ROUTE_PATHS } from './routes.ts';

export type WeatherFetch = (input: string) => Promise<Response>;

const apiReadingSchema = z.object({
  data: z.unknown(),
  provider: z.object({ id: z.string().min(1), attribution: ProviderAttributionSchema }),
  updatedAt: z.iso.datetime().transform((iso) => new Date(iso)),
  status: z.enum(['fresh', 'stale']),
});

const defaultFetch: WeatherFetch = (input) => globalThis.fetch(input);

function apiUrl(baseUrl: string, dataType: WeatherDataType, location: GeoPoint, preferredIds: readonly string[]) {
  const query = new URLSearchParams({ latitude: String(location.latitude), longitude: String(location.longitude) });
  if (preferredIds[0] !== undefined) {
    query.set('provider', preferredIds[0]);
  }
  return `${baseUrl}${WEATHER_ROUTE_PATHS[dataType]}?${query.toString()}`;
}

export function createApiReadings(apiBaseUrl: string, fetch: WeatherFetch = defaultFetch): RemoteReadings {
  return {
    async read(dataType, location, preferredIds) {
      try {
        const response = await fetch(apiUrl(apiBaseUrl, dataType, location, preferredIds));
        if (!response.ok) {
          return null;
        }
        return apiReadingSchema.parse(await response.json());
      } catch {
        return null;
      }
    },
  };
}
