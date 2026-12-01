import type { GeoPoint, WeatherDataType } from '@zenith/core';
import type { WeatherReading } from '../domain/reading.ts';

export interface RemoteReadings {
  read(dataType: WeatherDataType, location: GeoPoint, preferredIds: readonly string[]): Promise<WeatherReading | null>;
}
