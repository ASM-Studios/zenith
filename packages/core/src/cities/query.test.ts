import { describe, expect, it } from 'vitest';
import { citySearchPath, isCityQuery } from './query.ts';

describe('citySearchPath', () => {
  it('encodes the trimmed query alone', () => {
    expect(citySearchPath(' saint denis ')).toBe('/api/cities?q=saint%20denis');
  });

  it('adds the country and the limit when given', () => {
    expect(citySearchPath('montreal', 'CA', 5)).toBe('/api/cities?q=montreal&country=CA&limit=5');
  });
});

describe('isCityQuery', () => {
  it('needs two characters after trimming', () => {
    expect(isCityQuery(' a ')).toBe(false);
    expect(isCityQuery('ab')).toBe(true);
  });
});
