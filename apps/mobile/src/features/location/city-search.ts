import { cityDetail, citySearchPath, isCityQuery, parseCities, type City, type CountryCode } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';
import type { PlaceResult } from './place.ts';

export async function searchCities(
  client: Pick<ApiClient, 'get'>,
  query: string,
  country: CountryCode,
): Promise<PlaceResult[]> {
  if (!isCityQuery(query)) {
    return [];
  }
  const cities = await client.get(citySearchPath(query, country), parseCities);
  return cities.map(placeResult);
}

function placeResult(city: City): PlaceResult {
  return { name: city.name, latitude: city.latitude, longitude: city.longitude, detail: cityDetail(city, 'en') };
}
