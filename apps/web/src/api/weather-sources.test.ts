import { stubAttribution } from '@zenith/core/testing';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { json, stubApi } from '../test/stub-api.ts';
import { fetchWeatherSources } from './weather-sources.ts';

afterEach(() => vi.unstubAllGlobals());

const location = { latitude: 48.85, longitude: 2.35 };
const path = '/api/weather/sources?dataType=hourly&latitude=48.85&longitude=2.35';
const sources = [
  { id: 'open-meteo', attribution: stubAttribution },
  { id: 'meteo-france', attribution: { ...stubAttribution, name: 'Meteo-France' } },
];

describe('fetchWeatherSources', () => {
  test('it asks the sources of a data type at a location and returns them', async () => {
    stubApi({ [path]: json(200, { dataType: 'hourly', sources }) });

    expect(await fetchWeatherSources('hourly', location)).toEqual(sources);
  });

  test('it rejects a failed request', async () => {
    stubApi({ [path]: json(500, {}) });

    await expect(fetchWeatherSources('hourly', location)).rejects.toThrow('500');
  });

  test('it rejects a body without a source list', async () => {
    stubApi({ [path]: json(200, {}) });

    await expect(fetchWeatherSources('hourly', location)).rejects.toThrow('sources');
  });
});
