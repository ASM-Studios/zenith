import type { WeatherProvider } from '@zenith/core';
import { createMetNorwayProvider, createOpenMeteoProvider } from '@zenith/weather';
import { createMeteoFranceVigilanceProvider } from '@zenith/weather/meteo-france-vigilance';

export interface WeatherProviderSettings {
  metNorwayContact: string;
  meteoFranceApiKey?: string;
}

export function createWeatherProviders({
  metNorwayContact,
  meteoFranceApiKey,
}: WeatherProviderSettings): WeatherProvider[] {
  const providers = [createOpenMeteoProvider(), createMetNorwayProvider({ contact: metNorwayContact })];
  if (meteoFranceApiKey !== undefined) {
    providers.push(createMeteoFranceVigilanceProvider({ apiKey: meteoFranceApiKey }));
  }
  return providers;
}
