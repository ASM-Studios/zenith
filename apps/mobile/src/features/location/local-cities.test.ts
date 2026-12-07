import { encodeCityPack, type CountryCode, type PackCity } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import { describe, expect, test } from 'vitest';
import { cityPackCountryKey, cityPackKey, createLocalCities } from './local-cities.ts';
import { memoryStorage } from './memory-key-value-storage.fake.ts';

const montreal: PackCity = {
  id: 1,
  name: 'Montréal',
  asciiName: 'Montreal',
  region: 'Quebec',
  latitude: 45.5,
  longitude: -73.57,
  population: 1700000,
};
const abisko: PackCity = {
  id: 2,
  name: 'Abisko',
  asciiName: 'Abisko',
  region: null,
  latitude: 68.35,
  longitude: 18.82,
  population: 100,
};

function fakeClient() {
  const paths: string[] = [];
  const client: Pick<ApiClient, 'get'> = {
    async get(path, parse) {
      paths.push(path);
      const country: CountryCode = path.includes('SE') ? 'SE' : 'CA';
      return parse(encodeCityPack(country, country === 'SE' ? [abisko] : [montreal]));
    },
  };
  return { client, paths };
}

describe('createLocalCities', () => {
  test('keep downloads the pack and stores it', async () => {
    const storage = memoryStorage();
    const { client, paths } = fakeClient();

    await createLocalCities(storage, client).keep('CA');

    expect(paths).toHaveLength(1);
    expect(await storage.getItem(cityPackKey)).toContain('Montréal');
  });

  test('keep does not download again when the storage already holds that country', async () => {
    const storage = memoryStorage({
      [cityPackKey]: JSON.stringify(encodeCityPack('CA', [montreal])),
      [cityPackCountryKey]: 'CA',
    });
    const { client, paths } = fakeClient();

    await createLocalCities(storage, client).keep('CA');

    expect(paths).toEqual([]);
  });

  test('keep does not download again for the country already in memory', async () => {
    const { client, paths } = fakeClient();
    const local = createLocalCities(memoryStorage(), client);

    await local.keep('CA');
    await local.keep('CA');

    expect(paths).toHaveLength(1);
  });

  test('keep replaces the stored pack for another country', async () => {
    const storage = memoryStorage();
    const local = createLocalCities(storage, fakeClient().client);

    await local.keep('CA');
    await local.keep('SE');

    const stored = await storage.getItem(cityPackKey);
    expect(stored).toContain('Abisko');
    expect(stored).not.toContain('Montréal');
  });

  test('search finds montreal as Montréal from the kept pack', async () => {
    const local = createLocalCities(memoryStorage(), fakeClient().client);
    await local.keep('CA');

    const results = await local.search('CA', 'montreal', 5);

    expect(results.map((city) => city.name)).toEqual(['Montréal']);
  });

  test('search reads a stored pack after a restart without downloading', async () => {
    const storage = memoryStorage();
    await createLocalCities(storage, fakeClient().client).keep('CA');
    const { client, paths } = fakeClient();

    const results = await createLocalCities(storage, client).search('CA', 'montreal', 5);

    expect(results.map((city) => city.name)).toEqual(['Montréal']);
    expect(paths).toEqual([]);
  });

  test('search throws when no pack of that country is kept', async () => {
    const local = createLocalCities(memoryStorage(), fakeClient().client);
    await local.keep('CA');

    await expect(local.search('SE', 'abisko', 5)).rejects.toThrow('no local city pack for this country');
  });

  test('a corrupt stored pack counts as absent and is downloaded again', async () => {
    const storage = memoryStorage({ [cityPackKey]: '{not json', [cityPackCountryKey]: 'CA' });
    const { client, paths } = fakeClient();
    const local = createLocalCities(storage, client);

    await expect(local.search('CA', 'montreal', 5)).rejects.toThrow('no local city pack');
    await local.keep('CA');

    expect(paths).toHaveLength(1);
    expect(await storage.getItem(cityPackCountryKey)).toBe('CA');
  });

  test('a stored pack of another country is not read', async () => {
    const storage = memoryStorage({ [cityPackKey]: '{not json', [cityPackCountryKey]: 'SE' });
    const keysRead: string[] = [];
    const counting = {
      ...storage,
      async getItem(key: string) {
        keysRead.push(key);
        return storage.getItem(key);
      },
    };

    await expect(createLocalCities(counting, fakeClient().client).search('CA', 'montreal', 5)).rejects.toThrow(
      'no local city pack',
    );

    expect(keysRead).not.toContain(cityPackKey);
  });

  test('keep stores the downloaded pack without searching it', async () => {
    const storage = memoryStorage();
    const local = createLocalCities(storage, fakeClient().client);

    await local.keep('SE');
    await local.keep('CA');

    expect((await local.search('CA', 'montreal', 5)).map((city) => city.name)).toEqual(['Montréal']);
    await expect(local.search('SE', 'abisko', 5)).rejects.toThrow('no local city pack');
  });

  test('a second search reuses the index without reading the pack again', async () => {
    const storage = memoryStorage();
    await createLocalCities(storage, fakeClient().client).keep('CA');
    const keysRead: string[] = [];
    const counting = {
      ...storage,
      async getItem(key: string) {
        keysRead.push(key);
        return storage.getItem(key);
      },
    };
    const local = createLocalCities(counting, fakeClient().client);

    await local.search('CA', 'montreal', 5);
    await local.search('CA', 'mont', 5);

    expect(keysRead.filter((key) => key === cityPackKey)).toHaveLength(1);
  });

  test.each([
    ['no pack is stored', {}],
    ['the stored pack is of another country', { [cityPackKey]: JSON.stringify(encodeCityPack('SE', [abisko])) }],
  ])('search throws when %s', async (_, pack) => {
    const storage = memoryStorage({ ...pack, [cityPackCountryKey]: 'CA' });

    await expect(createLocalCities(storage, fakeClient().client).search('CA', 'montreal', 5)).rejects.toThrow(
      'no local city pack',
    );
  });
});
