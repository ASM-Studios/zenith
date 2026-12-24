import {
  AlertSchema,
  AuroraRasterSchema,
  HourlyForecastSchema,
  KpSchema,
  type GeoPoint,
  type WeatherDataType,
} from '@zenith/core';
import type { Cache } from '@zenith/cache';
import { roundLocation, type WeatherService } from '@zenith/weather';
import { z } from 'zod';
import { createLimiter } from '../../lib/limiter.ts';
import type { SpaceWeatherFeedType } from '../space/space.feeds.ts';
import { readSpaceWeather } from '../space/space.read.ts';
import { spaceWeatherSource } from '../space/source.ts';
import { readingOutcome, type ReadingLogger, type ReadingOutcome } from './readings.outcome.ts';

export const MAX_WEATHER_CALLS_PER_TYPE = 4;

export interface RunReadingsOptions {
  cache: Cache;
  weather: WeatherService;
  logger: ReadingLogger;
  now: () => Date;
}

function memoized<Key, Value>(keyOf: (key: Key) => string, load: (key: Key) => Value) {
  const loaded = new Map<string, Value>();
  return (key: Key) => {
    const id = keyOf(key);
    const value = loaded.get(id) ?? load(key);
    loaded.set(id, value);
    return value;
  };
}

function pointKey(point: GeoPoint) {
  const { latitude, longitude } = roundLocation(point);
  return `${latitude}:${longitude}`;
}

export function createRunReadings({ cache, weather, logger, now }: RunReadingsOptions) {
  function spaceReading<T>(dataType: SpaceWeatherFeedType, schema: z.ZodType<T>) {
    return memoized(
      () => dataType,
      () =>
        readingOutcome(dataType, logger, () =>
          readSpaceWeather({ cache, source: spaceWeatherSource, now }, dataType, schema),
        ),
    );
  }

  function weatherReading<T>(dataType: WeatherDataType, schema: z.ZodType<T>) {
    const limit = createLimiter(MAX_WEATHER_CALLS_PER_TYPE);
    return memoized(pointKey, (point: GeoPoint): Promise<ReadingOutcome<T>> =>
      readingOutcome(dataType, logger, async () => {
        const reading = await limit(() => weather.get(dataType, point));
        return { status: reading.status, data: schema.parse(reading.data) };
      }),
    );
  }

  const kp = spaceReading('kp', KpSchema);
  const auroraRaster = spaceReading('auroraGrid', AuroraRasterSchema);
  return {
    kp: () => kp(undefined),
    auroraRaster: () => auroraRaster(undefined),
    hourly: weatherReading('hourly', z.array(HourlyForecastSchema)),
    alerts: weatherReading('alerts', z.array(AlertSchema)),
  };
}

export type RunReadings = ReturnType<typeof createRunReadings>;
