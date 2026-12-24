import { type GeoPoint, timeZoneAt } from '@zenith/core';
import { useMemo } from 'react';

export function useLocationTimeZone({ latitude, longitude }: GeoPoint): string {
  return useMemo(() => timeZoneAt({ latitude, longitude }), [latitude, longitude]);
}
