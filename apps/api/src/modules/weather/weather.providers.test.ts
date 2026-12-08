import { offersDataType, type GeoPoint } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { createWeatherProviders } from './weather.providers.ts';

const metNorwayContact = 'ops@example.org';

function alertsSourceAt(location: GeoPoint, meteoFranceApiKey?: string) {
  const providers = createWeatherProviders({ metNorwayContact, meteoFranceApiKey });
  return providers.find((provider) => offersDataType(provider, 'alerts', location))?.id;
}

describe('createWeatherProviders', () => {
  it('registers Open-Meteo, MET Norway and MET Norway alerts without a Meteo-France key', () => {
    expect(createWeatherProviders({ metNorwayContact }).map(({ id }) => id)).toEqual([
      'open-meteo',
      'met-norway',
      'met-norway-alerts',
    ]);
  });

  it('puts Meteo-France vigilance before MET Norway alerts when its key is set', () => {
    const providers = createWeatherProviders({ metNorwayContact, meteoFranceApiKey: 'key' });

    expect(providers.map(({ id }) => id)).toEqual([
      'open-meteo',
      'met-norway',
      'meteo-france-vigilance',
      'met-norway-alerts',
    ]);
  });

  it('answers alerts with the national source of the point by default', () => {
    expect(alertsSourceAt({ latitude: 69.65, longitude: 18.96 }, 'key')).toBe('met-norway-alerts');
    expect(alertsSourceAt({ latitude: 48.85, longitude: 2.35 }, 'key')).toBe('meteo-france-vigilance');
    expect(alertsSourceAt({ latitude: 48.85, longitude: 2.35 })).toBeUndefined();
  });
});
