import { declaresMethod } from '../providers/declared-method.ts';
import { isCovered } from './coverage.ts';
import type { WeatherDataType } from './data-types.ts';
import type { GeoPoint } from './geo-point.ts';
import { WEATHER_DATA_METHODS, type WeatherProvider } from './provider.ts';

export function offersDataType(provider: WeatherProvider, dataType: WeatherDataType, location: GeoPoint): boolean {
  return (
    declaresMethod(provider, dataType, WEATHER_DATA_METHODS) && isCovered(provider.capabilities.coverage, location)
  );
}
