import type { FastifyPluginAsync } from 'fastify';
import { describeIssues } from '../../lib/zod-issues.ts';
import { citySearchQuery } from './cities.schema.ts';
import { searchCities } from './cities.repository.ts';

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
};
