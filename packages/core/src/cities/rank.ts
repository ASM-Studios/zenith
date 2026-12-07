import { foldName } from './normalize.ts';
import { trigrams } from './trigram.ts';
import type { City } from './types.ts';

export const similarityThreshold = 0.3;

interface TrigramPostings {
  postings: Map<string, number[]>;
  sizes: Uint16Array;
}

export interface CityIndex {
  cities: readonly City[];
  nameKeys: readonly string[];
  names: TrigramPostings;
  asciiNames: TrigramPostings;
}

interface Match {
  city: City;
  score: number;
}

function postingsOf(keys: readonly string[]): TrigramPostings {
  const postings = new Map<string, number[]>();
  const sizes = new Uint16Array(keys.length);
  keys.forEach((key, position) => {
    const keyTrigrams = trigrams(key);
    sizes[position] = keyTrigrams.size;
    for (const trigram of keyTrigrams) {
      const positions = postings.get(trigram);
      if (positions) positions.push(position);
      else postings.set(trigram, [position]);
    }
  });
  return { postings, sizes };
}

export function indexCities(cities: readonly City[]): CityIndex {
  const nameKeys = cities.map((city) => foldName(city.name));
  const asciiKeys = cities.map((city) => city.asciiName.toLowerCase());
  return { cities, nameKeys, names: postingsOf(nameKeys), asciiNames: postingsOf(asciiKeys) };
}

function sharedCounts({ postings }: TrigramPostings, queryTrigrams: ReadonlySet<string>, count: number) {
  const shared = new Uint16Array(count);
  for (const trigram of queryTrigrams) for (const position of postings.get(trigram) ?? []) shared[position]! += 1;
  return shared;
}

function similarityAt(shared: Uint16Array, sizes: Uint16Array, querySize: number, position: number): number {
  const common = shared[position]!;
  const union = sizes[position]! + querySize - common;
  return union === 0 ? 0 : common / union;
}

function byRelevance(left: Match, right: Match): number {
  return right.score - left.score || right.city.population - left.city.population || left.city.id - right.city.id;
}

export function searchCityIndex(index: CityIndex, query: string, limit: number): City[] {
  const key = foldName(query);
  if (key === '') return [];
  const queryTrigrams = trigrams(key);
  const count = index.cities.length;
  const nameShared = sharedCounts(index.names, queryTrigrams, count);
  const asciiShared = sharedCounts(index.asciiNames, queryTrigrams, count);
  const matches: Match[] = [];
  for (let position = 0; position < count; position += 1) {
    const score = Math.max(
      similarityAt(nameShared, index.names.sizes, queryTrigrams.size, position),
      similarityAt(asciiShared, index.asciiNames.sizes, queryTrigrams.size, position),
    );
    if (score >= similarityThreshold || index.nameKeys[position]!.startsWith(key)) {
      matches.push({ city: index.cities[position]!, score });
    }
  }
  return matches
    .toSorted(byRelevance)
    .slice(0, limit)
    .map((match) => match.city);
}

export function rankCities(cities: readonly City[], query: string, limit: number): City[] {
  return searchCityIndex(indexCities(cities), query, limit);
}
