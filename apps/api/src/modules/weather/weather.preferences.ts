import type { WeatherDataType } from '@zenith/core';

export const WEATHER_PREFERENCE_KEY = 'weather';

export function preferredProviderIds(
  dataType: WeatherDataType,
  requested: string | undefined,
  preferences: Record<string, string>,
): string[] {
  return [requested, preferences[dataType], preferences[WEATHER_PREFERENCE_KEY]].filter(
    (id): id is string => id !== undefined,
  );
}
