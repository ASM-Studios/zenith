import { cleanup, configure, fireEvent, screen, within } from '@testing-library/react';
import { createStubWeatherProvider, stubAttribution, stubHourlyForecast } from '@zenith/core/testing';
import type { WeatherFetch } from '@zenith/weather';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { json, stubApi } from '../../test/stub-api.ts';
import { apiStopped, clientWith, memoryStorage, renderWeather } from '../../test/weather-client.tsx';
import { sourcePreferencesStorageKey } from './source-preferences-storage.ts';

configure({ asyncUtilTimeout: 5000 });

const parisPath = '/en/weather?lat=48.85&lon=2.35&name=Paris';
const savedAt = new Date('2026-01-15T08:00:00Z');
const working = createStubWeatherProvider();
const metNorwayReading = {
  data: stubHourlyForecast,
  provider: { id: 'met-norway', attribution: { ...stubAttribution, name: 'MET Norway' } },
  updatedAt: savedAt.toISOString(),
  status: 'fresh',
};

beforeEach(() => {
  stubApi({ '/api/auth/get-session': json(200, null) });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

async function hourlyOptions() {
  const hourly = await screen.findByRole('region', { name: 'Next 48 hours' });
  return within(hourly)
    .getAllByRole('option')
    .map((option) => option.textContent);
}

async function chooseHourlySource(value: string) {
  const hourly = await screen.findByRole('region', { name: 'Next 48 hours' });
  fireEvent.change(within(hourly).getByRole('combobox', { name: 'Source for Next 48 hours' }), { target: { value } });
  return hourly;
}

describe('weather source choice', () => {
  test('asks the API for the chosen source and shows its attribution', async () => {
    const fetch = vi.fn<WeatherFetch>(async (input) =>
      input.includes('provider=met-norway') ? Response.json(metNorwayReading) : apiStopped(input),
    );
    renderWeather(parisPath, clientWith(memoryStorage(), working, fetch, savedAt));

    const hourly = await chooseHourlySource('met-norway');

    expect(await within(hourly).findByRole('link', { name: 'MET Norway' })).toBeTruthy();
    expect(fetch.mock.calls.some(([input]) => input.includes('/hourly') && input.includes('provider=met-norway'))).toBe(
      true,
    );
  });

  test('falls back to the browser sources when the server does not list them', async () => {
    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));

    expect(await hourlyOptions()).toEqual(['Automatic', 'Open-Meteo', 'MET Norway']);
  });

  test('offers the sources the server lists for the location', async () => {
    stubApi({
      '/api/auth/get-session': json(200, null),
      '/api/weather/sources?dataType=hourly&latitude=48.85&longitude=2.35': json(200, {
        dataType: 'hourly',
        sources: [
          { id: 'open-meteo', attribution: { ...stubAttribution, name: 'Open-Meteo' } },
          { id: 'meteo-france', attribution: { ...stubAttribution, name: 'Meteo-France' } },
        ],
      }),
    });
    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));

    await vi.waitFor(async () => expect(await hourlyOptions()).toEqual(['Automatic', 'Open-Meteo', 'Meteo-France']));
  });

  test('keeps the choice after a reload while signed out', async () => {
    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));
    await chooseHourlySource('met-norway');
    await vi.waitFor(() => expect(localStorage.getItem(sourcePreferencesStorageKey)).toContain('met-norway'));
    cleanup();

    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));

    const hourly = await screen.findByRole('region', { name: 'Next 48 hours' });
    const select = within(hourly).getByRole('combobox', { name: 'Source for Next 48 hours' });
    expect(select instanceof HTMLSelectElement && select.value).toBe('met-norway');
  });

  test('keeps the account choice when saving a new one fails', async () => {
    stubApi({
      '/api/auth/get-session': json(200, { session: {}, user: { name: 'Ada', email: 'ada@example.com' } }),
      'GET /api/me/preferences': json(200, { sourcePreferences: { hourly: 'open-meteo' } }),
      'PUT /api/me/preferences': json(500, { error: 'down' }),
    });
    renderWeather(parisPath, clientWith(memoryStorage(), working, apiStopped, savedAt));
    const select = await screen.findByRole('combobox', { name: 'Source for Next 48 hours' });
    await vi.waitFor(() => expect(select instanceof HTMLSelectElement && select.value).toBe('open-meteo'));

    await chooseHourlySource('met-norway');

    await vi.waitFor(() => expect(select instanceof HTMLSelectElement && select.value).toBe('open-meteo'));
    expect(localStorage.getItem(sourcePreferencesStorageKey)).toBeNull();
  });
});
