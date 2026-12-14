import { describe, expect, it } from 'vitest';
import { createWeatherProviders } from './weather.providers.ts';

const metNorwayContact = 'ops@example.org';

describe('createWeatherProviders', () => {
  it('registers Open-Meteo then MET Norway without a Meteo-France key', () => {
    expect(createWeatherProviders({ metNorwayContact }).map(({ id }) => id)).toEqual(['open-meteo', 'met-norway']);
  });

  it('adds Meteo-France vigilance last when its key is set', () => {
    const providers = createWeatherProviders({ metNorwayContact, meteoFranceApiKey: 'key' });

    expect(providers.map(({ id }) => id)).toEqual(['open-meteo', 'met-norway', 'meteo-france-vigilance']);
  });
});
