import { createCache, createStorageStore, type KeyValueStorage } from '@zenith/cache';
import type { WeatherProvider } from '@zenith/core';
import {
  createMetNorwayProvider,
  createOpenMeteoProvider,
  createWeatherClient,
  createWeatherService,
  type RetryOptions,
  type WeatherClient,
  type WeatherFetch,
} from '@zenith/weather';

export interface BrowserWeatherClientOptions {
  apiBaseUrl: string;
  storage: KeyValueStorage;
  providers: readonly WeatherProvider[];
  fetch?: WeatherFetch;
  now?: () => Date;
  retry?: Partial<RetryOptions>;
}

const silent = { warn: () => undefined };

export const browserStorage: KeyValueStorage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

export function browserWeatherProviders(): WeatherProvider[] {
  return [createOpenMeteoProvider(), createMetNorwayProvider({})];
}

export function createBrowserWeatherClient(options: BrowserWeatherClientOptions): WeatherClient {
  const { apiBaseUrl, storage, providers, fetch, now, retry } = options;
  const cache = createCache(createStorageStore(storage, now), { logger: silent, now });
  const direct = createWeatherService({ cache, providers, logger: silent, now, retry });
  return createWeatherClient({ apiBaseUrl, direct, fetch });
}
