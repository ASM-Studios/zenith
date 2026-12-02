import type { WeatherProvider } from '@zenith/core';
import type { KeyValueStorage } from '@zenith/cache';
import type { WeatherClient, WeatherFetch } from '@zenith/weather';
import type { ReactNode } from 'react';
import { WeatherClientContext } from '../features/weather/weather-client-context.ts';
import { createBrowserWeatherClient } from '../features/weather/weather-client.ts';
import { renderRoute } from './render-route.tsx';

export const apiStopped: WeatherFetch = () => Promise.reject(new TypeError('Failed to fetch'));

export function memoryStorage(): KeyValueStorage {
  const entries = new Map<string, string>();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
  };
}

export function clientWith(storage: KeyValueStorage, provider: WeatherProvider, fetch: WeatherFetch, now: Date) {
  return createBrowserWeatherClient({
    apiBaseUrl: '',
    storage,
    providers: [provider],
    fetch,
    now: () => now,
    retry: { sleep: async () => undefined },
  });
}

export function renderWeather(path: string, client: WeatherClient) {
  renderRoute(path, ({ children }: { children: ReactNode }) => (
    <WeatherClientContext value={client}>{children}</WeatherClientContext>
  ));
}
