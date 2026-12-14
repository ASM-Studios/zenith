import type { City, LocalCity } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import type { ApiClient } from '../../api/client.ts';
import { searchCities } from './city-search.ts';

const abisko: City = { id: 1, name: 'Abisko', country: 'SE', region: 'Norrbotten', latitude: 68.35, longitude: 18.82 };

const cityOf = (city: City): LocalCity => ({ ...city, asciiName: city.name, population: 0 });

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

  test('the request path has no country when every country is searched', async () => {
    const { client, paths } = fakeClient([]);

    await searchCities(client, 'Abisko', null);

    expect(paths[0]).toContain('q=Abisko');
    expect(paths[0]).not.toContain('country=');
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

  describe('with a local pack', () => {
    const failing: Pick<ApiClient, 'get'> = {
      async get() {
        throw new Error('offline');
      },
    };

    test('falls back to the local pack when the API fails', async () => {
      const local = { search: async () => [cityOf(abisko)] };

      const results = await searchCities(failing, 'Abisko', 'SE', local);

      expect(results).toEqual([{ name: 'Abisko', latitude: 68.35, longitude: 18.82, detail: 'Norrbotten, Sweden' }]);
    });

    test('rethrows the API error when the local pack is missing', async () => {
      const local = {
        async search(): Promise<LocalCity[]> {
          throw new Error('no local city pack for this country');
        },
      };

      await expect(searchCities(failing, 'Abisko', 'SE', local)).rejects.toThrow('offline');
    });

    test('rethrows the API error without a chosen country, as no pack is kept for all countries', async () => {
      let searched = false;
      const local = {
        async search(): Promise<LocalCity[]> {
          searched = true;
          return [];
        },
      };

      await expect(searchCities(failing, 'Abisko', null, local)).rejects.toThrow('offline');
      expect(searched).toBe(false);
    });

    test('does not touch the local pack when the API answers', async () => {
      let searched = false;
      const local = {
        async search(): Promise<LocalCity[]> {
          searched = true;
          return [];
        },
      };

      await searchCities(fakeClient([abisko]).client, 'Abisko', 'SE', local);

      expect(searched).toBe(false);
    });
  });
});
