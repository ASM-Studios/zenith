import { offersDataType, type GeoPoint, type WeatherDataType, type WeatherProvider } from '@zenith/core';
import { mobileWeatherProviders } from './weather-client.ts';

export type SourceChoice = { id: string; name: string };

export function toSourceChoice({ id, attribution }: Pick<WeatherProvider, 'id' | 'attribution'>): SourceChoice {
  return { id, name: attribution.name };
}

export function bundledSourceChoices(dataType: WeatherDataType, location: GeoPoint): SourceChoice[] {
  return mobileWeatherProviders()
    .filter((provider) => offersDataType(provider, dataType, location))
    .map(toSourceChoice);
}

export async function loadSourceChoices(
  fetchSources: (dataType: WeatherDataType, location: GeoPoint) => Promise<SourceChoice[]>,
  dataType: WeatherDataType,
  location: GeoPoint,
): Promise<SourceChoice[]> {
  try {
    return await fetchSources(dataType, location);
  } catch {
    return bundledSourceChoices(dataType, location);
  }
}
