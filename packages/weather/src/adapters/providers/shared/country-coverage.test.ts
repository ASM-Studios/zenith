import { isCovered } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { countryCoverage } from './country-coverage.ts';

describe('countryCoverage', () => {
  it('covers a country with its stored boxes', () => {
    const norway = countryCoverage('NO');

    expect(isCovered(norway, { latitude: 59.91, longitude: 10.75 })).toBe(true);
    expect(isCovered(norway, { latitude: 59.33, longitude: 18.07 })).toBe(false);
  });

  it('refuses a country without stored boxes', () => {
    expect(() => countryCoverage('NO', 'XX')).toThrow('no coverage boxes for country XX');
  });
});
