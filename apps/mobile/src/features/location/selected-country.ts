import { preferredCountry, type CountryCode } from '@zenith/core';
import type { KeyValueStorage } from './selected-place.ts';

export const selectedCountryKey = 'zenith.cityCountry';

export function createSelectedCountryStore(storage: KeyValueStorage, locale: string | undefined) {
  return {
    async load(): Promise<CountryCode> {
      const stored = await storage.getItem(selectedCountryKey).catch(() => null);
      return preferredCountry(stored, locale);
    },
    async save(code: CountryCode): Promise<void> {
      await storage.setItem(selectedCountryKey, code);
    },
  };
}
