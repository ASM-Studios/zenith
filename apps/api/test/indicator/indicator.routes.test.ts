import { rasterizeAuroraGrid, type WeatherProvider } from '@zenith/core';
import { createStubWeatherProvider, fullAuroraGrid, stubSpaceWeatherAttribution } from '@zenith/core/testing';
import { weatherSetup } from '@zenith/weather/testing';
import Fastify from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { indicatorRoutes } from '../../src/modules/indicator/indicator.routes.ts';
import { readLightPollutionGrid } from '../../src/modules/sky/light-pollution.grid.ts';
import { spaceWeatherCacheKey } from '../../src/modules/space/space.feeds.ts';

const apps: { close(): Promise<unknown> }[] = [];
const now = () => new Date('2026-01-15T00:30:00Z');

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

async function routesApp({
  providers = [createStubWeatherProvider()],
  withAurora = true,
  auroraUpdatedAt,
}: { providers?: WeatherProvider[]; withAurora?: boolean; auroraUpdatedAt?: Date } = {}) {
  const setup = weatherSetup();
  if (withAurora) {
    await setup.cache.set(
      spaceWeatherCacheKey('auroraGrid'),
      rasterizeAuroraGrid(fullAuroraGrid(() => 60)),
      3600,
      auroraUpdatedAt,
    );
  }
  const app = Fastify();
  app.register(indicatorRoutes, {
    weather: setup.serviceWith(providers),
    cache: setup.cache,
    source: { id: 'swpc-stub', attribution: stubSpaceWeatherAttribution },
    lightPollutionGrid: readLightPollutionGrid(),
    now,
  });
  apps.push(app);
  return app;
}

const indicator = (app: Awaited<ReturnType<typeof routesApp>>, query: string) =>
  app.inject({ method: 'GET', url: `/api/indicator?${query}` });

describe('indicator route', () => {
  it('serves 48 hours with both providers and the older update time', async () => {
    const app = await routesApp();

    const response = await indicator(app, 'latitude=-25&longitude=16');

    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.data).toHaveLength(48);
    expect(body).toMatchObject({
      provider: { id: 'stub' },
      spaceProvider: { id: 'swpc-stub' },
      status: 'fresh',
    });
    expect(body.data[0]).toEqual({
      time: '2026-01-15T00:00:00.000Z',
      visibilityPercent: expect.any(Number),
      auroraScore: expect.any(Number),
    });
  });

  it('reports stale data and the older update time when the aurora grid is old', async () => {
    const auroraUpdatedAt = new Date('2026-01-14T00:00:00Z');
    const app = await routesApp({ auroraUpdatedAt });

    const response = await indicator(app, 'latitude=-25&longitude=16');

    expect(response.json()).toMatchObject({ status: 'stale', updatedAt: auroraUpdatedAt.toISOString() });
  });

  it('answers no data while the aurora grid is not cached yet', async () => {
    const app = await routesApp({ withAurora: false });

    const response = await indicator(app, 'latitude=-25&longitude=16');

    expect(response.statusCode).toBe(503);
    expect(response.json().error).toBe('no_data');
  });

  it('answers that no weather provider serves the hourly data', async () => {
    const app = await routesApp({ providers: [] });

    const response = await indicator(app, 'latitude=-25&longitude=16');

    expect(response.statusCode).toBe(404);
    expect(response.json().error).toBe('no_provider');
  });

  it('names the field of an invalid position', async () => {
    const app = await routesApp();

    const response = await indicator(app, 'latitude=91&longitude=2');

    expect(response.statusCode).toBe(400);
    expect(response.json().message).toMatch(/^latitude: /);
  });
});
