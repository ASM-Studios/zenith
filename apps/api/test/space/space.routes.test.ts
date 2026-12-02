import { stubKp, stubSolarFlares, stubSolarWind, stubSpaceWeatherAttribution } from '@zenith/core/testing';
import { createCache, type CacheOptions } from '@zenith/cache';
import { memoryStore, testClock } from '@zenith/weather/testing';
import Fastify from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { spaceWeatherCacheKey } from '../../src/modules/space/space.feeds.ts';
import { spaceWeatherRoutes } from '../../src/modules/space/space.routes.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';

const url = '/api/space-weather/kp';
const apps: { close(): Promise<unknown> }[] = [];

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

function routesApp() {
  const clock = testClock();
  const cache = createCache(memoryStore().store, {
    logger: { warn: vi.fn<CacheOptions['logger']['warn']>() },
    now: clock.now,
  });
  const app = Fastify();
  app.register(spaceWeatherRoutes, {
    cache,
    source: { id: 'stub', attribution: stubSpaceWeatherAttribution },
    now: clock.now,
  });
  apps.push(app);
  return { app, cache, clock };
}

describe('space weather routes', () => {
  it('serves the cached Kp with its source and update time', async () => {
    const { app, cache, clock } = routesApp();
    await cache.set(spaceWeatherCacheKey('kp'), stubKp, 60);

    const response = await app.inject({ method: 'GET', url });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      data: stubKp,
      provider: { id: 'stub', attribution: stubSpaceWeatherAttribution },
      updatedAt: clock.now().toISOString(),
      status: 'fresh',
    });
  });

  it.each([
    ['solarWind', '/api/space-weather/solar-wind', stubSolarWind],
    ['flares', '/api/space-weather/flares', stubSolarFlares],
  ] as const)('serves the cached %s', async (dataType, path, data) => {
    const { app, cache } = routesApp();
    await cache.set(spaceWeatherCacheKey(dataType), data, 60);

    const response = await app.inject({ method: 'GET', url: path });

    expect(response.json()).toMatchObject({ data, status: 'fresh' });
  });

  it('marks data the jobs stopped refreshing as stale', async () => {
    const { app, cache, clock } = routesApp();
    await cache.set(spaceWeatherCacheKey('kp'), stubKp, 86_400);
    clock.advanceSeconds(3601);

    const response = await app.inject({ method: 'GET', url });

    expect(response.json()).toMatchObject({ status: 'stale' });
  });

  it('measures the age with the system clock unless one is given', async () => {
    const cache = createCache(memoryStore().store, { logger: { warn: vi.fn<CacheOptions['logger']['warn']>() } });
    const app = Fastify();
    app.register(spaceWeatherRoutes, { cache, source: { id: 'stub', attribution: stubSpaceWeatherAttribution } });
    apps.push(app);
    await cache.set(spaceWeatherCacheKey('kp'), stubKp, 60);

    const response = await app.inject({ method: 'GET', url });

    expect(response.json()).toMatchObject({ status: 'fresh' });
  });

  it('is wired into the app and answers 503 no_data before the first refresh', async () => {
    const app = buildTestApp();
    apps.push(app);

    const response = await app.inject({ method: 'GET', url });

    expect(response.statusCode).toBe(503);
    expect(response.json()).toEqual({ error: 'no_data', provider: 'noaa-swpc' });
  });
});
