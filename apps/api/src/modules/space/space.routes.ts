import type { SpaceWeatherProvider } from '@zenith/core';
import type { Cache } from '@zenith/cache';
import type { FastifyPluginAsync } from 'fastify';
import { readingBody } from '../weather/weather.replies.ts';
import { SPACE_WEATHER_FEED_TYPES, spaceWeatherCacheKey, spaceWeatherFeeds } from './space.feeds.ts';

export interface SpaceWeatherRoutesOptions {
  cache: Cache;
  source: Pick<SpaceWeatherProvider, 'id' | 'attribution'>;
  now?: () => Date;
}

export const spaceWeatherRoutes: FastifyPluginAsync<SpaceWeatherRoutesOptions> = async (app, options) => {
  const { cache, source, now = () => new Date() } = options;

  for (const dataType of SPACE_WEATHER_FEED_TYPES) {
    const { path, schema, staleAfterMs } = spaceWeatherFeeds[dataType];
    app.get(path, async (_request, reply) => {
      const entry = await cache.get(spaceWeatherCacheKey(dataType), schema);
      if (!entry) {
        return reply.status(503).send({ error: 'no_data', provider: source.id });
      }
      const age = now().getTime() - entry.updatedAt.getTime();
      return readingBody({
        data: entry.value,
        provider: { id: source.id, attribution: source.attribution },
        updatedAt: entry.updatedAt,
        status: age > staleAfterMs ? 'stale' : 'fresh',
      });
    });
  }
};
