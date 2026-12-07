import { type City, type CountryCode, isCityQuery } from '@zenith/core';
import { useEffect, useState } from 'react';
import { searchCities } from '../../api/cities.ts';

export const debounceMs = 300;

type CitySearchState = { status: 'idle' | 'loading' | 'error' | 'ready'; cities: City[] };

type Answer = { query: string; country: CountryCode; cities: City[] | null };

export function useCitySearch(input: string, country: CountryCode): CitySearchState {
  const query = input.trim();
  const [answer, setAnswer] = useState<Answer>({ query: '', country, cities: [] });
  const searching = isCityQuery(query);

  useEffect(() => {
    if (!searching) {
      return undefined;
    }
    let current = true;
    const timer = setTimeout(() => {
      searchCities(query, country).then(
        (cities) => current && setAnswer({ query, country, cities }),
        () => current && setAnswer({ query, country, cities: null }),
      );
    }, debounceMs);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, country, searching]);

  if (!searching) {
    return { status: 'idle', cities: [] };
  }
  if (answer.query !== query || answer.country !== country) {
    return { status: 'loading', cities: [] };
  }
  return answer.cities === null ? { status: 'error', cities: [] } : { status: 'ready', cities: answer.cities };
}
