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
import { withTimeout } from './fetch-with-timeout.ts';

export interface MobileWeatherClientOptions {
  apiBaseUrl: string;
  storage: KeyValueStorage;
  providers: readonly WeatherProvider[];
  fetch?: WeatherFetch;
  now?: () => Date;
  retry?: Partial<RetryOptions>;
}

const silent = { warn: () => undefined };

export function mobileWeatherProviders(): WeatherProvider[] {
  return [createOpenMeteoProvider(), createMetNorwayProvider({})];
}

export function createMobileWeatherClient(options: MobileWeatherClientOptions): WeatherClient {
  const {
    apiBaseUrl,
    storage,
    providers,
    fetch = withTimeout((input, init) => globalThis.fetch(input, init)),
    now,
    retry,
  } = options;
  const cache = createCache(createStorageStore(storage, now), { logger: silent, now });
  const direct = createWeatherService({ cache, providers, logger: silent, now, retry });
  return createWeatherClient({ apiBaseUrl, direct, fetch });
}
