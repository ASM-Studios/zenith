import { describe, expect, it } from 'vitest';
import { cityPackPath, citySearchPath, isCityQuery } from './query.ts';

describe('citySearchPath', () => {
  it('encodes the trimmed query alone', () => {
    expect(citySearchPath(' saint denis ')).toBe('/api/cities?q=saint%20denis');
  });

  it('adds the country when given', () => {
    expect(citySearchPath('montreal', 'CA')).toBe('/api/cities?q=montreal&country=CA');
  });
});

describe('isCityQuery', () => {
  it('needs two characters after trimming', () => {
    expect(isCityQuery(' a ')).toBe(false);
    expect(isCityQuery('ab')).toBe(true);
  });
});

describe('cityPackPath', () => {
  it('points to the pack of the encoded country', () => {
    expect(cityPackPath('FR')).toBe('/api/cities/pack/FR');
    expect(cityPackPath('a/b')).toBe('/api/cities/pack/a%2Fb');
  });
});
