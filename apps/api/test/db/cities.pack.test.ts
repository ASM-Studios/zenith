import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { client } from '../../src/db/index.ts';
import { importCities } from '../../src/modules/cities/cities.import.ts';
import { loadRegions } from '../../src/modules/cities/cities.regions.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { admin1Fixture, citiesFixture, resetCities } from '../helpers/cities.ts';

const app = buildTestApp();

const pack = (country: string) => app.inject({ method: 'GET', url: `/api/cities/pack/${country}` });

beforeAll(async () => {
  await resetCities();
  await importCities(citiesFixture, await loadRegions(admin1Fixture));
});

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('GET /api/cities/pack/:country', () => {
  it('returns the cities of the country as packed tuples with region names', async () => {
    const response = await pack('FR');

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({
      country: 'FR',
      regions: ['Île-de-France'],
      cities: [[2988507, 'Paris', '', 0, 48.8534, 2.3488, 2138551]],
    });
  });

  it('orders the cities by population', async () => {
    const body = (await pack('US')).json<{ regions: string[]; cities: [number, string, string, number][] }>();

    expect(body.cities.map(([id]) => id)).toEqual([4409896, 4951788]);
    expect(body.regions).toEqual(['Missouri', 'Massachusetts']);
  });

  it('accepts a lowercase country code', async () => {
    const response = await pack('fr');

    expect(response.statusCode).toBe(200);
    expect(response.json().country).toBe('FR');
  });

  it('answers 400 for an unknown country code', async () => {
    const response = await pack('ZZ');

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toBe('invalid_country');
  });

  it('returns empty lists for a known country absent from the data', async () => {
    const response = await pack('JP');

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ country: 'JP', regions: [], cities: [] });
  });

  it('sets the cache header', async () => {
    const response = await pack('FR');

    expect(response.headers['cache-control']).toBe('public, max-age=86400');
  });
});
