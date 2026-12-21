import { stubAttribution } from '@zenith/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { createApiClient, type Fetch } from '../../api/client.ts';
import { fetchWeatherSources } from './weather-sources-api.ts';

describe('fetchWeatherSources', () => {
  it('asks for the data type and the place and returns the source names', async () => {
    const fetch = vi.fn<Fetch>(async () =>
      Response.json({ dataType: 'hourly', sources: [{ id: 'open-meteo', attribution: stubAttribution }] }),
    );
    const client = createApiClient({ getBaseUrl: () => 'https://zenith.test', fetch });

    const choices = await fetchWeatherSources(client, 'hourly', { latitude: 48.85, longitude: 2.35 });

    expect(choices).toEqual([{ id: 'open-meteo', name: stubAttribution.name }]);
    expect(fetch.mock.calls[0]?.[0]).toBe(
      'https://zenith.test/api/weather/sources?dataType=hourly&latitude=48.85&longitude=2.35',
    );
  });
});
