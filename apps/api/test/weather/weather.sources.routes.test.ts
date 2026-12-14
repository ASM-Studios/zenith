import type { WeatherProvider } from '@zenith/core';
import { createStubWeatherProvider, stubAttribution } from '@zenith/core/testing';
import Fastify from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { weatherSourceRoutes } from '../../src/modules/weather/weather.sources.routes.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';

const apps: { close(): Promise<unknown> }[] = [];

afterEach(async () => {
  await Promise.all(apps.splice(0).map((app) => app.close()));
});

const france = { south: 41.3, west: -5.2, north: 51.1, east: 9.6 };

function sourcesApp(providers: WeatherProvider[]) {
  const app = Fastify();
  app.register(weatherSourceRoutes, { providers });
  apps.push(app);
  return app;
}

function getSources(app: ReturnType<typeof Fastify>, query: string) {
  return app.inject({ method: 'GET', url: `/api/weather/sources?${query}` });
}

type SourcesResponse = Awaited<ReturnType<typeof getSources>>;

function sourceIds(response: SourcesResponse) {
  return response.json<{ sources: { id: string }[] }>().sources.map((source) => source.id);
}

describe('weather sources routes', () => {
  it('lists a region-limited source inside its coverage and leaves it out outside it', async () => {
    const app = sourcesApp([
      createStubWeatherProvider({ id: 'france', coverage: { kind: 'regions', regions: [france] } }),
      createStubWeatherProvider({ id: 'global' }),
    ]);

    const paris = await getSources(app, 'dataType=current&latitude=48.85&longitude=2.35');
    const tokyo = await getSources(app, 'dataType=current&latitude=35.68&longitude=139.69');

    expect(sourceIds(paris)).toEqual(['france', 'global']);
    expect(sourceIds(tokyo)).toEqual(['global']);
  });

  it('leaves out a source that does not declare the data type', async () => {
    const app = sourcesApp([
      createStubWeatherProvider({ id: 'current-only', dataTypes: ['current'] }),
      createStubWeatherProvider({ id: 'global' }),
    ]);

    const response = await getSources(app, 'dataType=pollen&latitude=48.85&longitude=2.35');

    expect(response.statusCode).toBe(200);
    expect(sourceIds(response)).toEqual(['global']);
  });

  it('lists the covering sources in registration order, the default first', async () => {
    const app = sourcesApp(['a', 'b', 'c'].map((id) => createStubWeatherProvider({ id })));

    const response = await getSources(app, 'dataType=daily&latitude=48.85&longitude=2.35');

    const body = response.json<{ dataType: string; sources: { id: string; attribution: unknown }[] }>();
    expect(body.dataType).toBe('daily');
    expect(body.sources.map((source) => source.id)).toEqual(['a', 'b', 'c']);
    expect(body.sources).toEqual(['a', 'b', 'c'].map((id) => ({ id, attribution: stubAttribution })));
  });

  it('answers an empty list when no source covers the point', async () => {
    const app = sourcesApp([createStubWeatherProvider({ coverage: { kind: 'regions', regions: [france] } })]);

    const response = await getSources(app, 'dataType=current&latitude=35.68&longitude=139.69');

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ dataType: 'current', sources: [] });
  });

  it('judges coverage at the rounded point the readings use', async () => {
    const app = sourcesApp([
      createStubWeatherProvider({
        id: 'edge',
        coverage: { kind: 'regions', regions: [{ south: 40, west: -5, north: 48.85, east: 10 }] },
      }),
    ]);

    const inside = await getSources(app, 'dataType=current&latitude=48.854&longitude=2.35');
    const outside = await getSources(app, 'dataType=current&latitude=48.856&longitude=2.35');

    expect(sourceIds(inside)).toEqual(['edge']);
    expect(sourceIds(outside)).toEqual([]);
  });

  it.each([
    ['dataType', 'dataType=wind&latitude=48&longitude=2'],
    ['dataType', 'latitude=48&longitude=2'],
    ['latitude', 'dataType=current&latitude=91&longitude=2'],
    ['longitude', 'dataType=current&latitude=48'],
  ])('rejects a bad %s with invalid_query naming the field', async (field, query) => {
    const app = sourcesApp([createStubWeatherProvider()]);

    const response = await getSources(app, query);

    expect(response.statusCode).toBe(400);
    const body = response.json<{ error: string; message: string; issues: { path: string[] }[] }>();
    expect(body.error).toBe('invalid_query');
    expect(body.message).toMatch(new RegExp(`^${field}: `));
    expect(body.issues[0]?.path).toEqual([field]);
  });

  it('is wired into the app and open to anonymous clients', async () => {
    const app = buildTestApp({ weatherProviders: [createStubWeatherProvider()] });
    apps.push(app);

    const response = await app.inject({
      method: 'GET',
      url: '/api/weather/sources?dataType=current&latitude=48.85&longitude=2.35',
    });

    expect(response.statusCode).toBe(200);
    expect(sourceIds(response)).toEqual(['stub']);
  });
});
