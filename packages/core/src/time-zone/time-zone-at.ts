import tzLookup from 'tz-lookup';
import { GeoPointSchema, type GeoPoint } from '../weather/geo-point.ts';

export const timeZoneAt = (position: GeoPoint): string => {
  const { latitude, longitude } = GeoPointSchema.parse(position);
  return tzLookup(latitude, longitude);
};
