import type { FastifyPluginAsync } from 'fastify';
import { auroraRoutes } from './aurora.routes.ts';
import { SPACE_WEATHER_FEED_TYPES, spaceWeatherFeeds } from './space.feeds.ts';
import { noData, readSpaceWeather, type SpaceWeatherReadOptions } from './space.read.ts';

export type SpaceWeatherRoutesOptions = Omit<SpaceWeatherReadOptions, 'now'> & { now?: () => Date };

export const spaceWeatherRoutes: FastifyPluginAsync<SpaceWeatherRoutesOptions> = async (app, options) => {
  const read = { ...options, now: options.now ?? (() => new Date()) };

  for (const dataType of SPACE_WEATHER_FEED_TYPES) {
    const { path, schema } = spaceWeatherFeeds[dataType];
    if (path) {
      app.get(path, async (_request, reply) => {
        return (await readSpaceWeather(read, dataType, schema)) ?? noData(reply, read);
      });
    }
  }

  await app.register(auroraRoutes, read);
};
