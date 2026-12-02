import { rasterizeAuroraGrid } from '@zenith/core';
import {
  fullAuroraGrid,
  stubAuroraGrid,
  stubHemisphericPower,
  stubSpaceWeatherAttribution,
} from '@zenith/core/testing';
import { createCache, type CacheOptions } from '@zenith/cache';
import { memoryStore, testClock } from '@zenith/weather/testing';
import Fastify from 'fastify';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { spaceWeatherCacheKey } from '../../src/modules/space/space.feeds.ts';
import { spaceWeatherRoutes } from '../../src/modules/space/space.routes.ts';

const apps: { close(): Promise<unknown> }[] = [];

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

function fullGrid(probabilityAt: (latitude: number, longitude: number) => number) {
  return rasterizeAuroraGrid(fullAuroraGrid(probabilityAt));
}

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
  return { app, cache };
}

describe('aurora routes', () => {
  it('samples the probability at the requested position', async () => {
    const { app, cache } = routesApp();
    await cache.set(
      spaceWeatherCacheKey('auroraGrid'),
      fullGrid((latitude) => (latitude === 65 ? 40 : 0)),
      60,
    );

    const response = await app.inject({
      method: 'GET',
      url: '/api/space-weather/aurora/probability?latitude=65&longitude=-147.5',
    });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toMatchObject({
      data: { probabilityPercent: 40, observationTime: stubAuroraGrid.observationTime },
      status: 'fresh',
    });
  });

  it('names the invalid field of a bad position', async () => {
    const { app } = routesApp();

    const response = await app.inject({
      method: 'GET',
      url: '/api/space-weather/aurora/probability?latitude=95&longitude=0',
    });

    expect(response.statusCode).toBe(400);
    expect(response.json()).toMatchObject({ error: 'invalid_query', message: expect.stringContaining('latitude') });
  });

  it('answers 503 no_data on both aurora routes before the first refresh', async () => {
    const { app } = routesApp();

    const probability = await app.inject({
      method: 'GET',
      url: '/api/space-weather/aurora/probability?latitude=60&longitude=10',
    });
    const oval = await app.inject({ method: 'GET', url: '/api/space-weather/aurora/oval' });

    expect([probability.statusCode, oval.statusCode]).toEqual([503, 503]);
    expect(oval.json()).toEqual({ error: 'no_data', provider: 'stub' });
  });

  it('lists only the cells above zero in the oval', async () => {
    const { app, cache } = routesApp();
    await cache.set(
      spaceWeatherCacheKey('auroraGrid'),
      fullGrid((latitude, longitude) => (latitude === 70 && longitude === -150 ? 25 : 0)),
      60,
    );

    const response = await app.inject({ method: 'GET', url: '/api/space-weather/aurora/oval' });

    expect(response.json().data.points).toEqual([{ latitude: 70, longitude: -150, probabilityPercent: 25 }]);
  });

  it('serves the cached hemispheric power', async () => {
    const { app, cache } = routesApp();
    await cache.set(spaceWeatherCacheKey('hemisphericPower'), stubHemisphericPower, 60);

    const response = await app.inject({ method: 'GET', url: '/api/space-weather/hemispheric-power' });

    expect(response.json()).toMatchObject({ data: stubHemisphericPower, status: 'fresh' });
  });
});
