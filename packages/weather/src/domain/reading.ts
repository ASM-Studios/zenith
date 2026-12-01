import type { ProviderAttribution, WeatherProvider } from '@zenith/core';

export type WeatherStatus = 'fresh' | 'stale' | 'unavailable';

export interface WeatherReading {
  data: unknown;
  provider: { id: string; attribution: ProviderAttribution };
  updatedAt: Date;
  status: 'fresh' | 'stale';
}

export function toWeatherReading(
  provider: WeatherProvider,
  entry: { value: unknown; updatedAt: Date },
  status: WeatherReading['status'],
): WeatherReading {
  return {
    data: entry.value,
    provider: { id: provider.id, attribution: provider.attribution },
    updatedAt: entry.updatedAt,
    status,
  };
}
