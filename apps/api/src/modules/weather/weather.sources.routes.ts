import type { WeatherProvider } from '@zenith/core';
import type { FastifyPluginAsync } from 'fastify';
import { WEATHER_SOURCES_PATH } from '@zenith/weather';
import { sendInvalidQuery } from './weather.replies.ts';
import { sourcesQuery } from './weather.schema.ts';
import { coveringSources } from './weather.sources.ts';

export interface WeatherSourceRoutesOptions {
  providers: readonly WeatherProvider[];
}

export const weatherSourceRoutes: FastifyPluginAsync<WeatherSourceRoutesOptions> = async (app, { providers }) => {
  app.route({
    method: 'GET',
    url: WEATHER_SOURCES_PATH,
    async handler(request, reply) {
      const query = sourcesQuery.safeParse(request.query);
      if (!query.success) {
        return sendInvalidQuery(reply, query.error.issues);
      }
      const { dataType, latitude, longitude } = query.data;
      return { dataType, sources: coveringSources(providers, dataType, { latitude, longitude }) };
    },
  });
};
