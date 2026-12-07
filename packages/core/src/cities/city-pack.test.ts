import { describe, expect, it } from 'vitest';
import { encodeCityPack, type PackCity } from './city-pack.ts';

const munich: PackCity = {
  id: 2867714,
  name: 'München',
  asciiName: 'Munich',
  region: 'Bavaria',
  latitude: 48.137434,
  longitude: 11.575491,
  population: 1260391,
};

describe('encodeCityPack', () => {
  it('packs a city as a tuple with coordinates rounded to four decimals', () => {
    expect(encodeCityPack('DE', [munich])).toEqual({
      country: 'DE',
      regions: ['Bavaria'],
      cities: [[2867714, 'München', 'Munich', 0, 48.1374, 11.5755, 1260391]],
    });
  });

  it('lists each region once and points cities to it', () => {
    const nuremberg = { ...munich, id: 2861650, name: 'Nürnberg', asciiName: 'Nuernberg' };
    const berlin = { ...munich, id: 2950159, name: 'Berlin', asciiName: 'Berlin', region: 'Land Berlin' };

    const pack = encodeCityPack('DE', [munich, berlin, nuremberg]);

    expect(pack.regions).toEqual(['Bavaria', 'Land Berlin']);
    expect(pack.cities.map((city) => city[3])).toEqual([0, 1, 0]);
  });

  it('leaves the ascii name empty when it repeats the name', () => {
    const [city] = encodeCityPack('DE', [{ ...munich, name: 'Berlin', asciiName: 'Berlin' }]).cities;

    expect(city?.[2]).toBe('');
  });

  it('marks a city without region with minus one', () => {
    const pack = encodeCityPack('DE', [{ ...munich, region: null }]);

    expect(pack.regions).toEqual([]);
    expect(pack.cities[0]?.[3]).toBe(-1);
  });
});
