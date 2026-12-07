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

  test('it accepts a city without a region', async () => {
    stubApi({ '/api/cities?q=ab&country=FR': json(200, { cities: [{ ...montreal, region: null }] }) });

    expect((await searchCities('ab', 'FR'))[0]?.region).toBeNull();
  });

  test('it rejects a malformed answer', async () => {
    stubApi({ '/api/cities?q=ab&country=FR': json(200, { cities: [{ id: 'x' }] }) });

    await expect(searchCities('ab', 'FR')).rejects.toThrow(TypeError);
  });

  test('it rejects an answer without a list', async () => {
    stubApi({ '/api/cities?q=ab&country=FR': json(200, {}) });

    await expect(searchCities('ab', 'FR')).rejects.toThrow(TypeError);
  });

  test('it rejects a failed request', async () => {
    stubApi({ '/api/cities?q=ab&country=FR': json(500, {}) });

    await expect(searchCities('ab', 'FR')).rejects.toThrow('500');
  });
});
