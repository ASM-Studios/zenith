import type { SpaceWeatherProvider } from '@zenith/core';
import type { Cache } from '@zenith/cache';
import type { FastifyReply } from 'fastify';
import type { z } from 'zod';
import { readingBody } from '../weather/weather.replies.ts';
import { spaceWeatherCacheKey, spaceWeatherFeeds, type SpaceWeatherFeedType } from './space.feeds.ts';

export interface SpaceWeatherReadOptions {
  cache: Cache;
  source: Pick<SpaceWeatherProvider, 'id' | 'attribution'>;
  now: () => Date;
}

export async function readSpaceWeather<T>(
  options: SpaceWeatherReadOptions,
  dataType: SpaceWeatherFeedType,
  schema: z.ZodType<T>,
) {
  const { cache, source, now } = options;
  const { staleAfterMs } = spaceWeatherFeeds[dataType];
  const entry = await cache.get(spaceWeatherCacheKey(dataType), schema);
  if (!entry) {
    return undefined;
  }
  const body = readingBody({
    data: entry.value,
    provider: { id: source.id, attribution: source.attribution },
    updatedAt: entry.updatedAt,
    status: now().getTime() - entry.updatedAt.getTime() > staleAfterMs ? 'stale' : 'fresh',
  });
  return { ...body, data: entry.value };
}

export function noData(reply: FastifyReply, read: SpaceWeatherReadOptions) {
  return reply.status(503).send({ error: 'no_data', provider: read.source.id });
}
