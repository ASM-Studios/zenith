import { CurrentConditionsSchema } from '@zenith/core';
import { createStubWeatherProvider, stubAttribution, stubCurrentConditions } from '@zenith/core/testing';
import type { WeatherClient } from '@zenith/weather';
import { describe, expect, it } from 'vitest';
import { loadWeatherReading } from './weather-reading.ts';

const paris = { latitude: 48.85, longitude: 2.35 };
const updatedAt = new Date('2026-01-15T08:00:00Z');

const clientReturning = (data: unknown, status: 'fresh' | 'stale' = 'fresh'): WeatherClient => ({
  get: async () => ({
    data,
    status,
    updatedAt,
    provider: { id: createStubWeatherProvider().id, attribution: stubAttribution },
  }),
});

describe('loadWeatherReading', () => {
  it('keeps the status, the update time and the source name of the reading', async () => {
    const reading = await loadWeatherReading(
      clientReturning(stubCurrentConditions, 'stale'),
      'current',
      paris,
      CurrentConditionsSchema,
    );

    expect(reading).toEqual({
      data: stubCurrentConditions,
      status: 'stale',
      updatedAt,
      attributionName: stubAttribution.name,
    });
  });

  it('rejects data that does not match the schema', async () => {
    await expect(
      loadWeatherReading(clientReturning({ nope: true }), 'current', paris, CurrentConditionsSchema),
    ).rejects.toThrow(/invalid|expected|required/i);
  });

  it('asks the client for the preferred sources', async () => {
    const asked: (readonly string[] | undefined)[] = [];
    const client: WeatherClient = {
      get: async (dataType, location, preferredIds) => {
        asked.push(preferredIds);
        return clientReturning(stubCurrentConditions).get(dataType, location);
      },
    };

    await loadWeatherReading(client, 'current', paris, CurrentConditionsSchema, ['met-norway']);

    expect(asked).toEqual([['met-norway']]);
  });
});
