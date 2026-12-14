import { type GeoPoint, ProviderAttributionSchema, type WeatherDataType } from '@zenith/core';
import { WEATHER_SOURCES_PATH } from '@zenith/weather';
import { z } from 'zod';
import { api } from './api.ts';

const weatherSourceSchema = z.object({ id: z.string().min(1), attribution: ProviderAttributionSchema });

const weatherSourcesSchema = z.object({ sources: z.array(weatherSourceSchema) });

export type WeatherSource = z.infer<typeof weatherSourceSchema>;

export function fetchWeatherSources(dataType: WeatherDataType, location: GeoPoint): Promise<WeatherSource[]> {
  const query = new URLSearchParams({
    dataType,
    latitude: String(location.latitude),
    longitude: String(location.longitude),
  });
  return api.get(`${WEATHER_SOURCES_PATH}?${query.toString()}`, (data) => weatherSourcesSchema.parse(data).sources);
}
