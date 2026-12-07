import { type City, type CountryCode, citySearchPath, parseCities } from '@zenith/core';
import { api } from './api.ts';

export function searchCities(query: string, country: CountryCode): Promise<City[]> {
  return api.get(citySearchPath(query, country), parseCities);
}
