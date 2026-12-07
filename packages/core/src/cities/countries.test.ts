import { describe, expect, it } from 'vitest';
import { countries, isCountryCode } from './countries.ts';

describe('countries', () => {
  it('lists 250 countries', () => {
    expect(countries).toHaveLength(250);
  });

  it('gives every country a unique code', () => {
    expect(new Set(countries.map((country) => country.code)).size).toBe(countries.length);
  });
});

describe('isCountryCode', () => {
  it('accepts a code of the list', () => {
    expect(isCountryCode('FR')).toBe(true);
  });

  it('rejects a code absent from the list', () => {
    expect(isCountryCode('ZZ')).toBe(false);
  });

  it('rejects a lowercase code', () => {
    expect(isCountryCode('fr')).toBe(false);
  });
});
