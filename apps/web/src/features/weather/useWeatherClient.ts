import type { WeatherClient } from '@zenith/weather';
import { use } from 'react';
import { apiBaseUrl } from '../../api/api.ts';
import { WeatherClientContext } from './weather-client-context.ts';
import { browserStorage, browserWeatherProviders, createBrowserWeatherClient } from './weather-client.ts';

let sharedClient: WeatherClient | null = null;

function defaultClient(): WeatherClient {
  sharedClient ??= createBrowserWeatherClient({
    apiBaseUrl,
    storage: browserStorage,
    providers: browserWeatherProviders(),
  });
  return sharedClient;
}

export function useWeatherClient(): WeatherClient {
  return use(WeatherClientContext) ?? defaultClient();
}
