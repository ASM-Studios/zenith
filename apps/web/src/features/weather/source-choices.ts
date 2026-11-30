import { offersDataType, type GeoPoint, type WeatherDataType } from '@zenith/core';
import type { SourceChoice } from './SourceSelector.tsx';
import { browserWeatherProviders } from './weather-client.ts';

const providers = browserWeatherProviders();

export function sourceChoices(dataType: WeatherDataType, location: GeoPoint): SourceChoice[] {
  return providers
    .filter((provider) => offersDataType(provider, dataType, location))
    .map((provider) => ({ id: provider.id, name: provider.attribution.name }));
}
