import { isCountryCode, type CountryCode } from '@zenith/core';
import type { KeyValueStorage } from './selected-place.ts';

export const selectedCountryKey = 'zenith.cityCountry';
export const allCountriesValue = 'all';

export type CountryScope = CountryCode | null;

export function createSelectedCountryStore(storage: KeyValueStorage) {
  return {
    async load(): Promise<CountryScope> {
      const stored = await storage.getItem(selectedCountryKey).catch(() => null);
      return stored !== null && isCountryCode(stored) ? stored : null;
    },
    async save(scope: CountryScope): Promise<void> {
      await storage.setItem(selectedCountryKey, scope ?? allCountriesValue);
    },
  };
}
