import type { Favorite } from '../../api/locations.ts';
import { parseCoordinate } from '../locations/location-input.ts';

export type WeatherLocation = { name: string | null; latitude: number; longitude: number };

export function weatherLocation(params: URLSearchParams, favorites: readonly Favorite[]): WeatherLocation | null {
  const latitude = parseCoordinate(params.get('lat') ?? '', 90);
  const longitude = parseCoordinate(params.get('lon') ?? '', 180);
  if (latitude !== undefined && longitude !== undefined) {
    return { name: params.get('name') || null, latitude, longitude };
  }
  const [first] = favorites;
  return first ? { name: first.name, latitude: first.latitude, longitude: first.longitude } : null;
}
