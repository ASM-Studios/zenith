import { cleanup, screen, within } from '@testing-library/react';
import { ProviderUnavailableError, type WeatherProvider } from '@zenith/core';
import { createStubWeatherProvider, stubAttribution, stubCurrentConditions } from '@zenith/core/testing';
import type { KeyValueStorage, WeatherClient, WeatherFetch } from '@zenith/weather';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { renderRoute } from '../../test/render-route.tsx';
import { json, stubApi } from '../../test/stub-api.ts';
import { WeatherClientContext } from './weather-client-context.ts';
import { createBrowserWeatherClient } from './weather-client.ts';
import { formatTemperature, formatTime } from './weather-format.ts';

const paris = { latitude: 48.85, longitude: 2.35 };
const parisPath = '/en/weather?lat=48.85&lon=2.35&name=Paris';
const savedAt = new Date('2026-01-15T08:00:00Z');
const hourLater = new Date(savedAt.getTime() + 3_600_000);
const working = createStubWeatherProvider();
const down = createStubWeatherProvider({ error: new ProviderUnavailableError('stub', 'down') });
const apiStopped: WeatherFetch = () => Promise.reject(new TypeError('Failed to fetch'));

function memoryStorage(): KeyValueStorage {
  const entries = new Map<string, string>();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
  };
}

function clientWith(storage: KeyValueStorage, provider: WeatherProvider, fetch: WeatherFetch, now: Date) {
  return createBrowserWeatherClient({
    apiBaseUrl: '',
    storage,
    providers: [provider],
    fetch,
    now: () => now,
    retry: { sleep: async () => undefined },
  });
}

function renderWeather(path: string, client: WeatherClient) {
  renderRoute(path, ({ children }: { children: ReactNode }) => (
    <WeatherClientContext value={client}>{children}</WeatherClientContext>
  ));
}

beforeEach(() => {
  stubApi({ '/api/auth/get-session': json(200, null) });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('weather page', () => {
  test('shows the current conditions from the providers when the API is stopped', async () => {
    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));

    const now = await screen.findByRole('region', { name: 'Now' });
    expect(
      await within(now).findByText(formatTemperature(stubCurrentConditions.temperatureCelsius, 'en')),
    ).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Weather in Paris' })).toBeTruthy();
    expect(within(now).getByText(`Updated ${formatTime(savedAt, 'en')}`)).toBeTruthy();
    expect(within(now).getByRole('link', { name: stubAttribution.name })).toBeTruthy();
    expect(screen.queryByRole('status')).toBeNull();
  });

  test('shows 48 hourly and 7 daily forecasts with the API stopped', async () => {
    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));

    const hourly = await screen.findByRole('region', { name: 'Next 48 hours' });
    expect(await within(hourly).findAllByRole('listitem')).toHaveLength(48);
    const daily = screen.getByRole('region', { name: 'Next 7 days' });
    expect(await within(daily).findAllByRole('listitem')).toHaveLength(7);
  });

  test('marks only the section whose source is down as stale', async () => {
    const storage = memoryStorage();
    await clientWith(storage, working, apiStopped, savedAt).get('current', paris);
    const currentDown: WeatherProvider = { ...working, getCurrent: down.getCurrent };

    renderWeather(parisPath, clientWith(storage, currentDown, apiStopped, hourLater));

    const now = await screen.findByRole('region', { name: 'Now' });
    expect(await within(now).findByRole('status')).toBeTruthy();
    await within(screen.getByRole('region', { name: 'Next 7 days' })).findAllByRole('listitem');
    expect(screen.getAllByRole('status')).toHaveLength(1);
  });

  test('shows saved data with its time when the API and the source are down', async () => {
    const storage = memoryStorage();
    await clientWith(storage, working, apiStopped, savedAt).get('current', paris);

    renderWeather(parisPath, clientWith(storage, down, apiStopped, hourLater));

    const now = await screen.findByRole('region', { name: 'Now' });
    expect((await within(now).findByRole('status')).textContent).toContain(formatTime(savedAt, 'en'));
    expect(within(now).getByText(formatTemperature(stubCurrentConditions.temperatureCelsius, 'en'))).toBeTruthy();
  });

  test('shows the last API reading when the API and the source go down', async () => {
    const storage = memoryStorage();
    const apiReading = {
      data: stubCurrentConditions,
      provider: { id: 'stub', attribution: stubAttribution },
      updatedAt: savedAt.toISOString(),
      status: 'fresh',
    };
    await clientWith(storage, down, async () => Response.json(apiReading), savedAt).get('current', paris);

    renderWeather(parisPath, clientWith(storage, down, apiStopped, hourLater));

    expect((await screen.findByRole('status')).textContent).toContain(formatTime(savedAt, 'en'));
  });

  test('says the data is unavailable when nothing is saved', async () => {
    renderWeather(parisPath, clientWith(memoryStorage(), down, apiStopped, savedAt));

    const alerts = await screen.findAllByRole('alert');
    expect(alerts.map((alert) => alert.textContent)).toEqual(
      Array(3).fill('This data is unavailable right now and no saved copy exists.'),
    );
  });

  test('names the place by its coordinates when the address gives no name', async () => {
    renderWeather('/en/weather?lat=48.85&lon=2.35', clientWith(memoryStorage(), working, apiStopped, savedAt));

    expect(await screen.findByRole('heading', { level: 1, name: 'Weather in 48.85, 2.35' })).toBeTruthy();
  });

  test('uses the first favorite when the address has no coordinates', async () => {
    localStorage.setItem('zenith.favorites', JSON.stringify([{ id: 'f1', name: 'Lyon', ...paris }]));

    renderWeather('/en/weather', clientWith(memoryStorage(), working, apiStopped, savedAt));

    expect(await screen.findByRole('heading', { level: 1, name: 'Weather in Lyon' })).toBeTruthy();
  });

  test('asks for a place when there is no favorite and no coordinates', async () => {
    renderWeather('/en/weather', clientWith(memoryStorage(), working, apiStopped, savedAt));

    expect(await screen.findByText('Choose a place to see its weather.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Go to locations' }).getAttribute('href')).toBe('/en/locations');
  });
});
