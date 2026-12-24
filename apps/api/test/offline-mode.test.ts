import {
  AuroraGridPointSchema,
  HemisphericPowerSchema,
  IndicatorSchema,
  KpSchema,
  SolarFlareSchema,
  SolarWindSchema,
  WEATHER_DATA_TYPES,
} from '@zenith/core';
import { createCache } from '@zenith/cache';
import { WEATHER_ROUTE_PATHS, weatherDataSchemas } from '@zenith/weather';
import { memoryStore } from '@zenith/weather/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { server } from '../../../test/msw-server.ts';
import { buildApp } from '../src/app.ts';
import { createJobs } from '../src/jobs/registry.ts';
import { createLogger } from '../src/lib/logger.ts';
import { readLightPollutionGrid } from '../src/modules/sky/light-pollution.grid.ts';
import { createSpaceWeatherSource } from '../src/modules/space/source.ts';
import { createWeatherProviders } from '../src/modules/weather/weather.providers.ts';

const point = 'latitude=69.65&longitude=18.96';
const logger = createLogger({ level: 'silent' });
const cache = createCache(memoryStore().store, { logger });
const spaceWeatherSource = createSpaceWeatherSource({ offline: true });
const app = buildApp({
  logger,
  cache,
  weatherProviders: createWeatherProviders({ metNorwayContact: 'ops@example.org', offline: true }),
  spaceWeatherSource,
  lightPollutionGrid: readLightPollutionGrid(),
});

const requests: string[] = [];
const recordRequest = ({ request }: { request: Request }) => requests.push(request.url);

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-24T12:20:00.000Z') });
  server.events.on('request:start', recordRequest);
  await Promise.all(createJobs({ spaceWeatherSource }).map((job) => job.run({ cache, logger })));
});

afterAll(async () => {
  vi.useRealTimers();
  server.events.removeListener('request:start', recordRequest);
  await app.close();
});

async function readDemo(url: string, schema: z.ZodType) {
  const response = await app.inject({ method: 'GET', url });
  const body = response.json();
  return { statusCode: response.statusCode, body, schemaError: schema.safeParse(body.data).error };
}

const freshDemoAnswer = {
  statusCode: 200,
  body: { provider: { id: 'zenith-demo' }, status: 'fresh' },
  schemaError: undefined,
};

describe('API in offline mode', () => {
  it('fills the space weather cache without any request', () => {
    expect(requests).toEqual([]);
  });

  it('detects a request that would leave, even when the caller swallows the failure', async () => {
    await fetch('https://api.open-meteo.com/v1/forecast').catch(() => undefined);

    expect(requests.splice(0)).toEqual(['https://api.open-meteo.com/v1/forecast']);
  });

  it.each(WEATHER_DATA_TYPES)('serves demo %s without any request', async (dataType) => {
    expect(await readDemo(`${WEATHER_ROUTE_PATHS[dataType]}?${point}`, weatherDataSchemas[dataType])).toMatchObject(
      freshDemoAnswer,
    );
    expect(requests).toEqual([]);
  });

  it('serves demo data to a user who prefers a real source', async () => {
    expect(
      await readDemo(`/api/weather/current?${point}&provider=open-meteo`, weatherDataSchemas.current),
    ).toMatchObject(freshDemoAnswer);
    expect(requests).toEqual([]);
  });

  it('lists the demo source as the only choice', async () => {
    const response = await app.inject({ method: 'GET', url: `/api/weather/sources?dataType=current&${point}` });

    expect(response.json().sources).toMatchObject([{ id: 'zenith-demo' }]);
  });

  it.each([
    ['kp', KpSchema],
    ['solar-wind', SolarWindSchema],
    ['flares', z.array(SolarFlareSchema)],
    ['hemispheric-power', HemisphericPowerSchema],
    [`aurora/probability?${point}`, z.object({ probabilityPercent: z.number() })],
    ['aurora/oval', z.object({ points: z.array(AuroraGridPointSchema).min(1) })],
  ] as const)('serves demo space weather on %s without any request', async (path, schema) => {
    expect(await readDemo(`/api/space-weather/${path}`, schema)).toMatchObject(freshDemoAnswer);
    expect(requests).toEqual([]);
  });

  it('scores the next 48 hours from demo data only', async () => {
    const answer = await readDemo(`/api/indicator?${point}`, IndicatorSchema);
    const { body } = answer;

    expect(answer).toMatchObject(freshDemoAnswer);
    expect(requests).toEqual([]);
    expect(body.data).toHaveLength(48);
    expect(body.spaceProvider.id).toBe('zenith-demo');
    expect(body.data[0].auroraScore).not.toBeNull();
  });
});
