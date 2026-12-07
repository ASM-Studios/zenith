import {
  cityPackPath,
  decodeCityPack,
  indexCities,
  searchCityIndex,
  type CityIndex,
  type CountryCode,
  type LocalCity,
} from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import type { KeyValueStorage } from './selected-place.ts';

export const cityPackKey = 'zenith.cityPack';
export const cityPackCountryKey = 'zenith.cityPackCountry';

type Loaded = { country: CountryCode; index: CityIndex };

function validPack(data: unknown): unknown {
  decodeCityPack(data);
  return data;
}

function storedCities(text: string | null, country: CountryCode): LocalCity[] | null {
  if (text === null) {
    return null;
  }
  try {
    const pack = decodeCityPack(JSON.parse(text));
    return pack.country === country ? pack.cities : null;
  } catch {
    return null;
  }
}

export function createLocalCities(storage: KeyValueStorage, client: Pick<ApiClient, 'get'>) {
  let loaded: Loaded | null = null;

  async function indexFor(country: CountryCode): Promise<CityIndex | null> {
    if (loaded?.country === country) {
      return loaded.index;
    }
    if ((await storage.getItem(cityPackCountryKey)) !== country) {
      return null;
    }
    const cities = storedCities(await storage.getItem(cityPackKey), country);
    if (cities === null) {
      await storage.removeItem(cityPackCountryKey);
      return null;
    }
    loaded = { country, index: indexCities(cities) };
    return loaded.index;
  }

  return {
    async keep(country: CountryCode): Promise<void> {
      if ((await storage.getItem(cityPackCountryKey)) === country) {
        return;
      }
      const pack = await client.get(cityPackPath(country), validPack);
      loaded = null;
      await storage.setItem(cityPackKey, JSON.stringify(pack));
      await storage.setItem(cityPackCountryKey, country);
    },
    async search(country: CountryCode, query: string, limit: number): Promise<LocalCity[]> {
      const index = await indexFor(country);
      if (index === null) {
        throw new Error('no local city pack for this country');
      }
      return searchCityIndex(index, query, limit);
    },
  };
}

export type LocalCities = ReturnType<typeof createLocalCities>;
