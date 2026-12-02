import type { GeoPoint } from '@zenith/core';
import tzLookup from 'tz-lookup';

export function placeTimeZone(position: GeoPoint): string {
  return tzLookup(position.latitude, position.longitude);
}
