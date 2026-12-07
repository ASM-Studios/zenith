import { auroraOvalPoints, AuroraRasterSchema, sampleAuroraProbability } from '@zenith/core';
import type { FastifyPluginAsync } from 'fastify';
import { describeIssues } from '../../lib/zod-issues.ts';
import { weatherQuery } from '../weather/weather.schema.ts';
import { noData, readSpaceWeather, type SpaceWeatherReadOptions } from './space.read.ts';

const pointQuery = weatherQuery.pick({ latitude: true, longitude: true });

export const auroraRoutes: FastifyPluginAsync<SpaceWeatherReadOptions> = async (app, read) => {
  app.get('/api/space-weather/aurora/probability', async (request, reply) => {
    const parsed = pointQuery.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'invalid_query', message: describeIssues(parsed.error.issues) });
    }
    const body = await readSpaceWeather(read, 'auroraGrid', AuroraRasterSchema);
    if (!body) {
      return noData(reply, read);
    }
    const raster = body.data;
    return {
      ...body,
      data: {
        observationTime: raster.observationTime,
        forecastTime: raster.forecastTime,
        probabilityPercent: sampleAuroraProbability(raster, parsed.data),
      },
    };
  });

  app.get('/api/space-weather/aurora/oval', async (_request, reply) => {
    const body = await readSpaceWeather(read, 'auroraGrid', AuroraRasterSchema);
    if (!body) {
      return noData(reply, read);
    }
    const raster = body.data;
    return {
      ...body,
      data: {
        observationTime: raster.observationTime,
        forecastTime: raster.forecastTime,
        points: auroraOvalPoints(raster),
      },
    };
  });
};
