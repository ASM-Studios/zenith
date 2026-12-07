import { type CountryCode, defaultCountry, isCountryCode } from '@zenith/core';

export const countryStorageKey = 'zenith.cityCountry';

function storedValue(): string | null {
  try {
    return window.localStorage.getItem(countryStorageKey);
  } catch {
    return null;
  }
}

export function readStoredCountry(): CountryCode {
  const raw = storedValue();
  return raw !== null && isCountryCode(raw) ? raw : defaultCountry(navigator.language);
}

export function writeStoredCountry(code: CountryCode): void {
  try {
    window.localStorage.setItem(countryStorageKey, code);
  } catch {
    return;
  }
}
