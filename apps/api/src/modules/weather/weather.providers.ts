import type { WeatherProvider } from '@zenith/core';
import { createMetNorwayProvider, createOpenMeteoProvider } from '@zenith/weather';
import { createMetNorwayAlertsProvider } from '@zenith/weather/met-norway-alerts';
import { createMeteoAlarmProvider } from '@zenith/weather/meteoalarm';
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
  providers.push(createMetNorwayAlertsProvider({ contact: metNorwayContact }), createMeteoAlarmProvider());
  return providers;
}
