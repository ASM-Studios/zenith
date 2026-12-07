import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { client } from '../../src/db/index.ts';
import { importCities } from '../../src/modules/cities/cities.import.ts';
import { loadRegions } from '../../src/modules/cities/cities.regions.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { admin1Fixture, citiesFixture, resetCities } from '../helpers/cities.ts';

const app = buildTestApp();

type Found = {
  id: number;
  name: string;
  country: string;
  region: string | null;
  latitude: number;
  longitude: number;
  timezone: string;
};

const search = (query: string) => app.inject({ method: 'GET', url: `/api/cities?${query}` });

async function found(query: string) {
  const response = await search(query);
  return response.json<{ cities: Found[] }>().cities;
}

const names = async (query: string) => (await found(query)).map((city) => city.name);

beforeAll(async () => {
  await resetCities();
  await importCities(citiesFixture, await loadRegions(admin1Fixture));
});

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('GET /api/cities', () => {
  it('finds Montréal from the unaccented name', async () => {
    expect((await names('q=montreal'))[0]).toBe('Montréal');
  });

  it('finds München from its German transliteration', async () => {
    expect((await names('q=muenchen'))[0]).toBe('München');
  });

  it('finds a city from a prefix and ignores the case', async () => {
    expect(await names('q=BARC')).toEqual(['Barcelona']);
  });

  it('answers with the name, country, region and coordinates', async () => {
    const response = await search('q=paris');

    expect(response.statusCode).toBe(200);
    expect(response.json().cities[0]).toEqual({
      id: 2988507,
      name: 'Paris',
      country: 'FR',
      region: 'Île-de-France',
      latitude: 48.85341,
      longitude: 2.3488,
      timezone: 'Europe/Paris',
    });
  });

  it('ranks cities of the same name by population', async () => {
    const regions = (await found('q=springfield')).map((city) => city.region);

    expect(regions).toEqual(['Missouri', 'Massachusetts']);
  });

  it('honours the limit', async () => {
    expect(await names('q=springfield&limit=1')).toEqual(['Springfield']);
  });

  it('keeps only the cities of the requested country', async () => {
    expect(await names('q=paris&country=FR')).toEqual(['Paris']);
    expect(await names('q=paris&country=ca')).toEqual([]);
  });

  it('returns an empty list when nothing matches', async () => {
    const response = await search('q=zzzzzz');

    expect(response.json()).toEqual({ cities: [] });
  });

  it('treats the LIKE wildcards of the query as plain text', async () => {
    expect(await names('q=%25%25')).toEqual([]);
  });

  it.each([
    ['a missing query', ''],
    ['a one character query', 'q=a'],
    ['a query over 100 characters', `q=${'a'.repeat(101)}`],
    ['a NUL character', 'q=pa%00ris'],
    ['a limit of zero', 'q=paris&limit=0'],
    ['a limit over 20', 'q=paris&limit=21'],
    ['a limit that is not a number', 'q=paris&limit=many'],
    ['an unknown country', 'q=paris&country=ZZ'],
  ])('rejects %s with 400', async (_label, query) => {
    const response = await search(query);

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toBe('invalid_query');
  });
});
