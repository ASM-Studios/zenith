import type { WeatherProvider } from '@zenith/core';
import { createMetNorwayProvider, createOpenMeteoProvider } from '@zenith/weather';
import { createDemoWeatherProvider } from '@zenith/weather/demo';
import { createMetNorwayAlertsProvider } from '@zenith/weather/met-norway-alerts';
import { createMeteoAlarmProvider } from '@zenith/weather/meteoalarm';
import { createMeteoFranceVigilanceProvider } from '@zenith/weather/meteo-france-vigilance';

export interface WeatherProviderSettings {
  metNorwayContact: string;
  meteoFranceApiKey?: string;
  offline?: boolean;
}

export function createWeatherProviders({
  metNorwayContact,
  meteoFranceApiKey,
  offline = false,
}: WeatherProviderSettings): WeatherProvider[] {
  if (offline) {
    return [createDemoWeatherProvider()];
  }
  const providers = [createOpenMeteoProvider(), createMetNorwayProvider({ contact: metNorwayContact })];
  if (meteoFranceApiKey !== undefined) {
    providers.push(createMeteoFranceVigilanceProvider({ apiKey: meteoFranceApiKey }));
  }
  providers.push(createMetNorwayAlertsProvider({ contact: metNorwayContact }), createMeteoAlarmProvider());
  return providers;
}
