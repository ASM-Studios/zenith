import { encodeCityPack } from '@zenith/core';
import type { FastifyPluginAsync } from 'fastify';
import { describeIssues } from '../../lib/zod-issues.ts';
import { cityPackParams, citySearchQuery } from './cities.schema.ts';
import { citiesOfCountry, searchCities } from './cities.repository.ts';

export const cityRoutes: FastifyPluginAsync = async (app) => {
  app.route({
    method: 'GET',
    url: '/api/cities',
    async handler(request, reply) {
      const query = citySearchQuery.safeParse(request.query);
      if (!query.success) {
        return reply
          .status(400)
          .send({ error: 'invalid_query', message: describeIssues(query.error.issues), issues: query.error.issues });
      }
      return { cities: await searchCities(query.data.q, query.data.limit, query.data.country) };
    },
  });

  app.route({
    method: 'GET',
    url: '/api/cities/pack/:country',
    async handler(request, reply) {
      const params = cityPackParams.safeParse(request.params);
      if (!params.success) {
        return reply.status(400).send({
          error: 'invalid_country',
          message: describeIssues(params.error.issues),
          issues: params.error.issues,
        });
      }
      reply.header('cache-control', 'public, max-age=86400');
      return encodeCityPack(params.data.country, await citiesOfCountry(params.data.country));
    },
  });
};
