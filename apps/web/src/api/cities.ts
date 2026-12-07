import { type CountryCode, citySearchPath } from '@zenith/core';
import { api } from './api.ts';

export type City = {
  id: number;
  name: string;
  country: string;
  region: string | null;
  latitude: number;
  longitude: number;
};

function isCity(value: unknown): value is City {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'name' in value &&
    typeof value.name === 'string' &&
    'country' in value &&
    typeof value.country === 'string' &&
    'region' in value &&
    (value.region === null || typeof value.region === 'string') &&
    'latitude' in value &&
    typeof value.latitude === 'number' &&
    'longitude' in value &&
    typeof value.longitude === 'number'
  );
}

function parseCities(data: unknown): City[] {
  const list = typeof data === 'object' && data !== null && 'cities' in data ? data.cities : undefined;
  if (Array.isArray(list) && list.every(isCity)) {
    return list.map(({ id, name, country, region, latitude, longitude }) => ({
      id,
      name,
      country,
      region,
      latitude,
      longitude,
    }));
  }
  throw new TypeError('the cities must be a list of cities');
}

export function searchCities(query: string, country: CountryCode): Promise<City[]> {
  return api.get(citySearchPath(query, country), parseCities);
}
