import { ProviderAttributionSchema, type GeoPoint, type WeatherDataType } from '@zenith/core';
import { WEATHER_SOURCES_PATH } from '@zenith/weather';
import { z } from 'zod';
import type { ApiClient } from '../../api/client.ts';
import { toSourceChoice, type SourceChoice } from './source-choices.ts';

const weatherSourcesSchema = z.object({
  sources: z.array(z.object({ id: z.string().min(1), attribution: ProviderAttributionSchema })),
});

export function fetchWeatherSources(
  client: Pick<ApiClient, 'get'>,
  dataType: WeatherDataType,
  location: GeoPoint,
): Promise<SourceChoice[]> {
  const query = new URLSearchParams({
    dataType,
    latitude: String(location.latitude),
    longitude: String(location.longitude),
  });
  return client.get(`${WEATHER_SOURCES_PATH}?${query.toString()}`, (data) =>
    weatherSourcesSchema.parse(data).sources.map(toSourceChoice),
  );
}
