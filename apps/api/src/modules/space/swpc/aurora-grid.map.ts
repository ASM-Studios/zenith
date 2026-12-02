import { signedLongitude, type AuroraGrid } from '@zenith/core';
import type { AuroraGridRaw } from './aurora-grid.schema.ts';

export function mapAuroraGrid(raw: AuroraGridRaw): AuroraGrid {
  return {
    observationTime: raw['Observation Time'],
    forecastTime: raw['Forecast Time'],
    points: raw.coordinates.map(([longitude, latitude, aurora]) => ({
      latitude,
      longitude: signedLongitude(longitude),
      probabilityPercent: aurora,
    })),
  };
}
