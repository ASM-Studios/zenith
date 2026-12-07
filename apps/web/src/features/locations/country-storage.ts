import { type CountryCode, preferredCountry } from '@zenith/core';

export const countryStorageKey = 'zenith.cityCountry';

function storedValue(): string | null {
  try {
    return window.localStorage.getItem(countryStorageKey);
  } catch {
    return null;
  }
}

export function readStoredCountry(): CountryCode {
  return preferredCountry(storedValue(), navigator.language);
}

export function writeStoredCountry(code: CountryCode): void {
  try {
    window.localStorage.setItem(countryStorageKey, code);
  } catch {
    return;
  }
}
