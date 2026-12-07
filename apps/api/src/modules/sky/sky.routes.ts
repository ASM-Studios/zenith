import { allSkyLightPollutionRatio, type LightPollutionGrid } from '@zenith/core';
import type { FastifyPluginAsync } from 'fastify';
import { describeIssues } from '../../lib/zod-issues.ts';
import { pointQuery } from '../weather/weather.schema.ts';

const ATTRIBUTION =
  'This product was made utilizing VIIRS Nighttime Lights (VNL) data produced by the Earth Observation Group, Payne Institute for Public Policy, Colorado School of Mines. Modified with the skyglow model of Duriscoe et al. (2018), CC BY 4.0.';

export const skyRoutes: FastifyPluginAsync<{ lightPollutionGrid: LightPollutionGrid }> = async (
  app,
  { lightPollutionGrid },
) => {
  app.get('/api/sky/light-pollution', async (request, reply) => {
    const parsed = pointQuery.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'invalid_query', message: describeIssues(parsed.error.issues) });
    }
    const allSkyRatio = allSkyLightPollutionRatio(lightPollutionGrid, parsed.data);
    if (allSkyRatio === null) {
      return reply.status(404).send({ error: 'no_data', message: 'No light pollution data at this position' });
    }
    return { allSkyRatio, attribution: ATTRIBUTION };
  });
};
