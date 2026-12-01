import type { GeoPoint, WeatherDataType } from '@zenith/core';
import type { WeatherReading } from '../domain/reading.ts';
import type { RemoteReadings } from '../ports/remote-readings.ts';
import type { WeatherService } from './service.ts';

export interface WeatherClient {
  get(dataType: WeatherDataType, location: GeoPoint, preferredIds?: readonly string[]): Promise<WeatherReading>;
}

export function createFallbackClient(remote: RemoteReadings, direct: WeatherService): WeatherClient {
  return {
    async get(dataType, location, preferredIds = []) {
      const fromRemote = await remote.read(dataType, location, preferredIds);
      if (!fromRemote) {
        return direct.get(dataType, location, preferredIds);
      }
      await direct.remember(dataType, location, fromRemote);
      return fromRemote;
    },
  };
}
