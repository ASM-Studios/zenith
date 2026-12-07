import { describe, expect, it } from 'vitest';
import { encodeCityPack, type PackCity } from './city-pack.ts';
import { decodeCityPack } from './city-pack-decode.ts';

const munich: PackCity = {
  id: 2867714,
  name: 'München',
  asciiName: 'Munich',
  region: 'Bavaria',
  latitude: 48.137434,
  longitude: 11.575491,
  population: 1260391,
};
const paris: PackCity = { ...munich, id: 2988507, name: 'Paris', asciiName: 'Paris', region: null };

describe('decodeCityPack', () => {
  it('gives back the encoded cities with their country and rounded coordinates', () => {
    const decoded = decodeCityPack(encodeCityPack('DE', [munich, paris]));

    expect(decoded).toEqual({
      country: 'DE',
      cities: [
        { ...munich, country: 'DE', latitude: 48.1374, longitude: 11.5755 },
        { ...paris, country: 'DE', latitude: 48.1374, longitude: 11.5755 },
      ],
    });
  });

  it('restores an omitted ascii name from the name', () => {
    const [city] = decodeCityPack(encodeCityPack('FR', [paris])).cities;

    expect(city.asciiName).toBe('Paris');
  });

  it.each([
    ['null', null],
    ['a missing cities list', { country: 'DE', regions: [] }],
    ['a missing country', { regions: [], cities: [] }],
    ['an unknown country code', { country: 'ZZ', regions: [], cities: [] }],
    ['regions that are not text', { country: 'DE', regions: [1], cities: [] }],
    ['a tuple of the wrong length', { country: 'DE', regions: [], cities: [[1, 'A', '', -1, 0, 0]] }],
    ['a city that is not a tuple', { country: 'DE', regions: [], cities: ['A'] }],
    ['a region index out of range', { country: 'DE', regions: ['B'], cities: [[1, 'A', '', 1, 0, 0, 1]] }],
    ['a region index below the minimum', { country: 'DE', regions: ['B'], cities: [[1, 'A', '', -2, 0, 0, 1]] }],
    ['a string where a number is expected', { country: 'DE', regions: [], cities: [[1, 'A', '', -1, '0', 0, 1]] }],
  ])('rejects %s', (_label, data) => {
    expect(() => decodeCityPack(data)).toThrow(new TypeError('the city pack is malformed'));
  });
});
