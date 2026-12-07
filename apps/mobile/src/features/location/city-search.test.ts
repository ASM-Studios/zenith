import type { City } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import type { ApiClient } from '../../api/client.ts';
import { searchCities } from './city-search.ts';

const abisko: City = { id: 1, name: 'Abisko', country: 'SE', region: 'Norrbotten', latitude: 68.35, longitude: 18.82 };

function fakeClient(cities: City[]) {
  const paths: string[] = [];
  const client: Pick<ApiClient, 'get'> = {
    async get(path, parse) {
      paths.push(path);
      return parse({ cities });
    },
  };
  return { client, paths };
}

describe('searchCities', () => {
  test('a query shorter than two characters sends no request', async () => {
    const { client, paths } = fakeClient([abisko]);

    await expect(searchCities(client, ' a ', 'SE')).resolves.toEqual([]);
    expect(paths).toEqual([]);
  });

  test('the request path carries the query and the chosen country', async () => {
    const { client, paths } = fakeClient([]);

    await searchCities(client, 'Abisko', 'SE');

    expect(paths[0]).toContain('q=Abisko');
    expect(paths[0]).toContain('country=SE');
  });

  test('the detail joins the region and the country name', async () => {
    const results = await searchCities(fakeClient([abisko]).client, 'Abisko', 'SE');

    expect(results).toEqual([{ name: 'Abisko', latitude: 68.35, longitude: 18.82, detail: 'Norrbotten, Sweden' }]);
  });

  test('the detail is only the country name when the city has no region', async () => {
    const results = await searchCities(fakeClient([{ ...abisko, region: null }]).client, 'Abisko', 'SE');

    expect(results[0]?.detail).toBe('Sweden');
  });

  test('a rejected request propagates', async () => {
    const client: Pick<ApiClient, 'get'> = {
      async get() {
        throw new Error('offline');
      },
    };

    await expect(searchCities(client, 'Abisko', 'SE')).rejects.toThrow('offline');
  });
});
