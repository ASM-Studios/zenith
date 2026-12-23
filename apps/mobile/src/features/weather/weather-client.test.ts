import { ProviderUnavailableError, type WeatherProvider } from '@zenith/core';
import { createStubWeatherProvider, stubAttribution, stubCurrentConditions } from '@zenith/core/testing';
import type { WeatherFetch } from '@zenith/weather';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../location/memory-key-value-storage.fake.ts';
import { createMobileWeatherClient, mobileWeatherProviders } from './weather-client.ts';

const paris = { latitude: 48.85, longitude: 2.35 };
const savedAt = new Date('2026-01-15T08:00:00Z');
const hourLater = new Date(savedAt.getTime() + 3_600_000);
const working = createStubWeatherProvider();
const down = createStubWeatherProvider({ error: new ProviderUnavailableError('stub', 'down') });
const apiStopped: WeatherFetch = () => Promise.reject(new TypeError('Failed to fetch'));

const clientWith = (storage: ReturnType<typeof memoryStorage>, provider: WeatherProvider, now: Date) =>
  createMobileWeatherClient({
    apiBaseUrl: 'http://localhost:8080',
    storage,
    providers: [provider],
    fetch: apiStopped,
    now: () => now,
    retry: { sleep: async () => undefined },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('mobile weather client', () => {
  it('reads the providers directly when the API is stopped', async () => {
    const reading = await clientWith(memoryStorage(), working, savedAt).get('current', paris);

    expect(reading.status).toBe('fresh');
    expect(reading.updatedAt).toEqual(savedAt);
    expect(reading.provider.attribution).toEqual(stubAttribution);
    expect(reading.data).toEqual(stubCurrentConditions);
  });

  it('returns the saved reading as stale with its update time when the API and the provider are down', async () => {
    const storage = memoryStorage();
    await clientWith(storage, working, savedAt).get('current', paris);

    const reading = await clientWith(storage, down, hourLater).get('current', paris);

    expect(reading.status).toBe('stale');
    expect(reading.updatedAt).toEqual(savedAt);
    expect(reading.data).toEqual(stubCurrentConditions);
  });

  it('bundles the Open-Meteo and MET Norway providers', () => {
    expect(mobileWeatherProviders().map((provider) => provider.id)).toEqual(['open-meteo', 'met-norway']);
  });

  it('asks the API through the global fetch when none is given', async () => {
    const body = {
      data: stubCurrentConditions,
      provider: { id: 'api-source', attribution: stubAttribution },
      updatedAt: savedAt.toISOString(),
      status: 'fresh',
    };
    const globalFetch = vi.fn<() => Promise<Response>>(async () => new Response(JSON.stringify(body)));
    vi.stubGlobal('fetch', globalFetch);
    const client = createMobileWeatherClient({
      apiBaseUrl: 'http://localhost:8080',
      storage: memoryStorage(),
      providers: [down],
    });

    const reading = await client.get('current', paris);

    expect(reading.provider.id).toBe('api-source');
    expect(globalFetch).toHaveBeenCalledOnce();
  });
});
