import type { GeoPoint, WeatherDataType } from '@zenith/core';
import type { WeatherClient } from '@zenith/weather';
import type { SpaceReading } from '../space/reading-state.ts';

export type Schema<T> = { parse(data: unknown): T };

export async function loadWeatherReading<T>(
  client: WeatherClient,
  dataType: WeatherDataType,
  location: GeoPoint,
  schema: Schema<T>,
  preferredIds: readonly string[] = [],
): Promise<SpaceReading<T>> {
  const reading = await client.get(dataType, location, preferredIds);
  return {
    data: schema.parse(reading.data),
    status: reading.status,
    updatedAt: reading.updatedAt,
    attributionName: reading.provider.attribution.name,
  };
}
