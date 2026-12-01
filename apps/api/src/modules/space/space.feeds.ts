import { KpSchema, SPACE_WEATHER_DATA_TYPES, type SpaceWeatherDataType } from '@zenith/core';
import type { z } from 'zod';

export interface SpaceWeatherFeed {
  path: string;
  schema: z.ZodType;
  everyMs: number;
  staleAfterMs: number;
}

const MINUTE_MS = 60_000;

export const spaceWeatherFeeds = {
  kp: { path: '/api/space-weather/kp', schema: KpSchema, everyMs: 15 * MINUTE_MS, staleAfterMs: 60 * MINUTE_MS },
} satisfies Partial<Record<SpaceWeatherDataType, SpaceWeatherFeed>>;

export type SpaceWeatherFeedType = keyof typeof spaceWeatherFeeds;

export const SPACE_WEATHER_FEED_TYPES = SPACE_WEATHER_DATA_TYPES.filter(
  (dataType): dataType is SpaceWeatherFeedType => dataType in spaceWeatherFeeds,
);

export function spaceWeatherCacheKey(dataType: SpaceWeatherFeedType): string {
  return `space-weather:${dataType}`;
}
