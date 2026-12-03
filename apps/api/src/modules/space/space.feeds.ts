import {
  AuroraGridSchema,
  AuroraRasterSchema,
  HemisphericPowerSchema,
  KpSchema,
  rasterizeAuroraGrid,
  SolarFlareSchema,
  SolarWindSchema,
  SPACE_WEATHER_DATA_TYPES,
  type SpaceWeatherDataType,
} from '@zenith/core';
import { z } from 'zod';

export interface SpaceWeatherFeed {
  path?: string;
  store?: (data: unknown) => unknown;
  schema: z.ZodType;
  everyMs: number;
  staleAfterMs: number;
}

const MINUTE_MS = 60_000;

const feeds = {
  kp: { path: '/api/space-weather/kp', schema: KpSchema, everyMs: 15 * MINUTE_MS, staleAfterMs: 60 * MINUTE_MS },
  solarWind: {
    path: '/api/space-weather/solar-wind',
    schema: SolarWindSchema,
    everyMs: 5 * MINUTE_MS,
    staleAfterMs: 20 * MINUTE_MS,
  },
  flares: {
    path: '/api/space-weather/flares',
    schema: z.array(SolarFlareSchema),
    everyMs: 10 * MINUTE_MS,
    staleAfterMs: 45 * MINUTE_MS,
  },
  auroraGrid: {
    schema: AuroraRasterSchema,
    store: (data) => rasterizeAuroraGrid(AuroraGridSchema.parse(data)),
    everyMs: 5 * MINUTE_MS,
    staleAfterMs: 30 * MINUTE_MS,
  },
  hemisphericPower: {
    path: '/api/space-weather/hemispheric-power',
    schema: HemisphericPowerSchema,
    everyMs: 10 * MINUTE_MS,
    staleAfterMs: 45 * MINUTE_MS,
  },
} satisfies Partial<Record<SpaceWeatherDataType, SpaceWeatherFeed>>;

export type SpaceWeatherFeedType = keyof typeof feeds;

export const spaceWeatherFeeds: Record<SpaceWeatherFeedType, SpaceWeatherFeed> = feeds;

export const SPACE_WEATHER_FEED_TYPES = SPACE_WEATHER_DATA_TYPES.filter(
  (dataType): dataType is SpaceWeatherFeedType => dataType in spaceWeatherFeeds,
);

export function spaceWeatherCacheKey(dataType: SpaceWeatherFeedType): string {
  return `space-weather:${dataType}`;
}
