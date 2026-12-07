import { describe, expect, it } from 'vitest';
import { type City, parseCities } from './city.ts';

const montreal: City = {
  id: 6077243,
  name: 'Montréal',
  country: 'CA',
  region: 'Quebec',
  latitude: 45.50884,
  longitude: -73.58781,
};

describe('parseCities', () => {
  it('keeps only the city fields of each entry', () => {
    expect(parseCities({ cities: [{ ...montreal, timezone: 'America/Toronto' }] })).toEqual([montreal]);
  });

  it('accepts a city without a region', () => {
    expect(parseCities({ cities: [{ ...montreal, region: null }] })[0]?.region).toBeNull();
  });

  it.each([
    ['an entry with a wrong field type', { cities: [{ ...montreal, id: 'x' }] }],
    ['an answer without a list', {}],
    ['a non-object answer', null],
  ])('rejects %s', (_label, data) => {
    expect(() => parseCities(data)).toThrow(TypeError);
  });
});
