import { useEffect, useState } from 'react';
import { type City, searchCities } from '../../api/cities.ts';

export const debounceMs = 300;
const minQueryLength = 2;

export type CitySearchState = { status: 'idle' | 'loading' | 'error' | 'ready'; cities: City[] };

type Answer = { query: string; cities: City[] | null };

export function useCitySearch(input: string): CitySearchState {
  const query = input.trim();
  const [answer, setAnswer] = useState<Answer>({ query: '', cities: [] });
  const searching = query.length >= minQueryLength;

  useEffect(() => {
    if (!searching) {
      return undefined;
    }
    let current = true;
    const timer = setTimeout(() => {
      searchCities(query).then(
        (cities) => current && setAnswer({ query, cities }),
        () => current && setAnswer({ query, cities: null }),
      );
    }, debounceMs);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, searching]);

  if (!searching) {
    return { status: 'idle', cities: [] };
  }
  if (answer.query !== query) {
    return { status: 'loading', cities: [] };
  }
  return answer.cities === null ? { status: 'error', cities: [] } : { status: 'ready', cities: answer.cities };
}
