import { createApiReadings, type WeatherFetch } from './adapters/http/api-readings.ts';
import { createFallbackClient, type WeatherClient } from './application/client.ts';
import type { WeatherService } from './application/service.ts';

export interface WeatherClientOptions {
  apiBaseUrl: string;
  direct: WeatherService;
  fetch?: WeatherFetch;
}

export function createWeatherClient({ apiBaseUrl, direct, fetch }: WeatherClientOptions): WeatherClient {
  return createFallbackClient(createApiReadings(apiBaseUrl, fetch), direct);
}
