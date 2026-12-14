import { offersDataType, type GeoPoint, type WeatherDataType, type WeatherProvider } from '@zenith/core';
import type { SourceChoice } from './SourceSelector.tsx';
import { browserWeatherProviders } from './weather-client.ts';

const providers = browserWeatherProviders();

export function toSourceChoice({ id, attribution }: Pick<WeatherProvider, 'id' | 'attribution'>): SourceChoice {
  return { id, name: attribution.name };
}

export function sourceChoices(dataType: WeatherDataType, location: GeoPoint): SourceChoice[] {
  return providers.filter((provider) => offersDataType(provider, dataType, location)).map(toSourceChoice);
}
