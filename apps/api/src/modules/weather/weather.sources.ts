import { offersDataType, type GeoPoint, type WeatherDataType, type WeatherProvider } from '@zenith/core';
import { roundLocation } from '@zenith/weather';

export function coveringSources(providers: readonly WeatherProvider[], dataType: WeatherDataType, location: GeoPoint) {
  const rounded = roundLocation(location);
  return providers
    .filter((provider) => offersDataType(provider, dataType, rounded))
    .map(({ id, attribution }) => ({ id, attribution }));
}
