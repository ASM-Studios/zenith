import type { LightPollutionGrid } from '@zenith/core';
import { AuroraRasterSchema, HourlyForecastSchema } from '@zenith/core';
import type { WeatherService } from '@zenith/weather';
import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { describeIssues } from '../../lib/zod-issues.ts';
import { noData, readSpaceWeather, type SpaceWeatherReadOptions } from '../space/space.read.ts';
import { sendWeatherError } from '../weather/weather.replies.ts';
import { pointQuery } from '../weather/weather.schema.ts';
import { buildIndicatorHours } from './indicator.hours.ts';

export type IndicatorRoutesOptions = Omit<SpaceWeatherReadOptions, 'now'> & {
  weather: WeatherService;
  lightPollutionGrid: LightPollutionGrid;
  now?: () => Date;
};

export const indicatorRoutes: FastifyPluginAsync<IndicatorRoutesOptions> = async (app, options) => {
  const { weather, lightPollutionGrid, cache, source } = options;
  const now = options.now ?? (() => new Date());
  const read = { cache, source, now };

  app.get('/api/indicator', async (request, reply) => {
    const parsed = pointQuery.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'invalid_query', message: describeIssues(parsed.error.issues) });
    }
    const aurora = await readSpaceWeather(read, 'auroraGrid', AuroraRasterSchema);
    if (!aurora) {
      return noData(reply, read);
    }
    try {
      const reading = await weather.get('hourly', parsed.data);
      const data = buildIndicatorHours(parsed.data, {
        hourly: z.array(HourlyForecastSchema).parse(reading.data),
        raster: aurora.data,
        lightPollution: lightPollutionGrid,
        now: now(),
      });
      const stale = reading.status === 'stale' || aurora.status === 'stale';
      return {
        data,
        provider: reading.provider,
        spaceProvider: aurora.provider,
        updatedAt: new Date(Math.min(reading.updatedAt.getTime(), Date.parse(aurora.updatedAt))).toISOString(),
        status: stale ? 'stale' : 'fresh',
      };
    } catch (error) {
      return sendWeatherError(reply, error);
    }
  });
};
