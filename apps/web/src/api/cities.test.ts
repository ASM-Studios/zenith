import { afterEach, describe, expect, test, vi } from 'vitest';
import { montreal } from '../test/cities.ts';
import { json, stubApi } from '../test/stub-api.ts';
import { searchCities } from './cities.ts';

afterEach(() => vi.unstubAllGlobals());

describe('searchCities', () => {
  test('it encodes the query, scopes it to the country and returns the cities', async () => {
    const fetch = stubApi({
      '/api/cities?q=saint%20denis&country=FR': json(200, { cities: [{ ...montreal, timezone: 'x' }] }),
    });

    expect(await searchCities('saint denis', 'FR')).toEqual([montreal]);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('it rejects a failed request', async () => {
    stubApi({ '/api/cities?q=ab&country=FR': json(500, {}) });

    await expect(searchCities('ab', 'FR')).rejects.toThrow('500');
  });
});
