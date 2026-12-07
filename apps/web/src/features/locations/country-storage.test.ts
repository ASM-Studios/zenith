import { afterEach, describe, expect, test, vi } from 'vitest';
import { countryStorageKey, readStoredCountry, writeStoredCountry } from './country-storage.ts';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('country storage', () => {
  test('countryStorageKey names the key under which the country is stored', () => {
    expect(countryStorageKey).toBe('zenith.cityCountry');
  });

  test('writeStoredCountry then readStoredCountry returns the same country', () => {
    writeStoredCountry('IT');

    expect(readStoredCountry()).toBe('IT');
  });

  test('readStoredCountry falls back to the browser region when nothing is stored', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('fr-CA');

    expect(readStoredCountry()).toBe('CA');
  });

  test('readStoredCountry falls back to the browser region when the stored code is unknown', () => {
    window.localStorage.setItem(countryStorageKey, 'ZZ');
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');

    expect(readStoredCountry()).toBe('GB');
  });

  test('readStoredCountry falls back to the browser region when storage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');

    expect(readStoredCountry()).toBe('GB');
  });

  test('writeStoredCountry does not throw when storage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(() => writeStoredCountry('IT')).not.toThrow();
  });
});
