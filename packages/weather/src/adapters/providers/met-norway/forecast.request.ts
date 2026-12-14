import type { GeoPoint } from '@zenith/core';
import { coordinate } from './coordinate.ts';

const FORECAST_URL = 'https://api.met.no/weatherapi/locationforecast/2.0/complete';

export function forecastUrl(location: GeoPoint): URL {
  const url = new URL(FORECAST_URL);
  url.search = new URLSearchParams({
    lat: coordinate(location.latitude),
    lon: coordinate(location.longitude),
  }).toString();
  return url;
}
