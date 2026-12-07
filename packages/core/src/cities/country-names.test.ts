import { describe, expect, it } from 'vitest';
import { countries } from './countries.ts';
import { countryName, defaultCountry, preferredCountry, sortedCountries } from './country-names.ts';

describe('countryName', () => {
  it('returns the English name for en', () => {
    expect(countryName('DE', 'en')).toBe('Germany');
  });

  it('returns the French name for fr', () => {
    expect(countryName('DE', 'fr')).toBe('Allemagne');
  });

  it('returns the French name for a French regional locale', () => {
    expect(countryName('DE', 'fr-CA')).toBe('Allemagne');
  });

  it('returns the code itself for an unknown code', () => {
    expect(countryName('ZZ', 'en')).toBe('ZZ');
  });
});

describe('defaultCountry', () => {
  it('reads the region of a hyphenated locale', () => {
    expect(defaultCountry('fr-CA')).toBe('CA');
  });

  it('reads the region of an underscored locale', () => {
    expect(defaultCountry('en_US')).toBe('US');
  });

  it('skips the script subtag to find the region', () => {
    expect(defaultCountry('zh-Hant-TW')).toBe('TW');
  });

  it('falls back to France for an undefined locale', () => {
    expect(defaultCountry(undefined)).toBe('FR');
  });

  it('falls back to France for a locale without region', () => {
    expect(defaultCountry('fr')).toBe('FR');
  });

  it('falls back to France for a region absent from the list', () => {
    expect(defaultCountry('en-ZZ')).toBe('FR');
  });
});

describe('sortedCountries', () => {
  it('sorts by French name in French', () => {
    const names = sortedCountries('fr').map((country) => country.names.fr);
    expect(names.indexOf('Allemagne')).toBeLessThan(names.indexOf('Autriche'));
  });

  it('does not reorder the original list', () => {
    const before = countries.map((country) => country.code);
    sortedCountries('en');
    expect(countries.map((country) => country.code)).toEqual(before);
  });
});

describe('preferredCountry', () => {
  it('keeps a known stored code', () => {
    expect(preferredCountry('SE', 'fr-FR')).toBe('SE');
  });

  it.each([null, 'ZZ'])('falls back to the locale region when the stored value is %s', (stored) => {
    expect(preferredCountry(stored, 'en-GB')).toBe('GB');
  });
});
