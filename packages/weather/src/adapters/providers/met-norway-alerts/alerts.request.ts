import type { GeoPoint } from '@zenith/core';
import { coordinate } from '../met-norway/coordinate.ts';

const ALERTS_URL = 'https://api.met.no/weatherapi/metalerts/2.0/current.json';

export function alertsRequest(location: GeoPoint, userAgent: string | undefined) {
  const url = new URL(ALERTS_URL);
  url.search = new URLSearchParams({
    lat: coordinate(location.latitude),
    lon: coordinate(location.longitude),
    lang: 'en',
  }).toString();
  return userAgent === undefined ? { url } : { url, headers: { 'User-Agent': userAgent } };
}
