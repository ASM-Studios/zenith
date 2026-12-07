import { describe, expect, it } from 'vitest';
import type { LocalCity } from './city-pack.ts';
import { indexCities, searchCityIndex } from './rank.ts';

function city(id: number, name: string, population: number, asciiName = name): LocalCity {
  return { id, name, asciiName, country: 'XX', region: null, latitude: 0, longitude: 0, population };
}

const montreal = city(6077243, 'Montréal', 1762949, 'Montreal');
const munich = city(2867714, 'München', 1260391, 'Munich');
const paris = city(2988507, 'Paris', 2138551);
const parisTexas = city(4717560, 'Paris', 24782);
const parisBis = city(4717561, 'Paris', 24782);
const parisot = city(2988600, 'Parisot', 800);

const cities = [parisot, parisBis, parisTexas, munich, paris, montreal];

const rankCities = (list: readonly LocalCity[], query: string, limit: number) =>
  searchCityIndex(indexCities(list), query, limit);

describe('searchCityIndex', () => {
  it('finds a city without its accents', () => {
    expect(rankCities(cities, 'montreal', 5)).toEqual([montreal]);
  });

  it('finds a city from a spelling of its umlaut', () => {
    expect(rankCities(cities, 'muenchen', 5)).toEqual([munich]);
  });

  it('finds a city by its ascii name', () => {
    expect(rankCities(cities, 'munich', 5)).toEqual([munich]);
  });

  it('breaks similarity ties by population, then by id', () => {
    expect(rankCities(cities, 'paris', 3)).toEqual([paris, parisTexas, parisBis]);
  });

  it('keeps a name prefix below the similarity threshold', () => {
    expect(rankCities([city(1, 'Saint-Rémy-de-Provence', 1)], 'saint', 5)).toHaveLength(1);
  });

  it('matches a prefix when neither side has a letter or a digit', () => {
    const dashes = city(9, '--', 1);

    expect(rankCities([dashes], '-', 5)).toEqual([dashes]);
  });

  it('returns nothing for an empty query or an unrelated name', () => {
    expect(rankCities(cities, '   ', 5)).toEqual([]);
    expect(rankCities(cities, 'zzzz', 5)).toEqual([]);
  });
});
