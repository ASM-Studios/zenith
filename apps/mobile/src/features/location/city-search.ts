import { cityDetail, citySearchPath, isCityQuery, parseCities, type City } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import type { LocalCities } from './local-cities.ts';
import type { PlaceResult } from './place.ts';
import type { CountryScope } from './selected-country.ts';

const localResultLimit = 10;

export async function searchCities(
  client: Pick<ApiClient, 'get'>,
  query: string,
  country: CountryScope,
  local?: Pick<LocalCities, 'search'>,
): Promise<PlaceResult[]> {
  if (!isCityQuery(query)) {
    return [];
  }
  try {
    const cities = await client.get(citySearchPath(query, country ?? undefined), parseCities);
    return cities.map(placeResult);
  } catch (error) {
    if (local === undefined || country === null) {
      throw error;
    }
    try {
      return (await local.search(country, query, localResultLimit)).map(placeResult);
    } catch {
      throw error;
    }
  }
}

function placeResult(city: City): PlaceResult {
  return { name: city.name, latitude: city.latitude, longitude: city.longitude, detail: cityDetail(city, 'en') };
}
