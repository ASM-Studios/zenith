import { signedLongitude, type AuroraGrid } from '@zenith/core';
import type { AuroraGridRaw } from './aurora-grid.schema.ts';

const LOWEST_AURORA_LATITUDE = 30;

function probabilityAt(latitude: number, aurora: number): number {
  return Math.abs(latitude) < LOWEST_AURORA_LATITUDE ? 0 : aurora;
}

export function mapAuroraGrid(raw: AuroraGridRaw): AuroraGrid {
  return {
    observationTime: raw['Observation Time'],
    forecastTime: raw['Forecast Time'],
    points: raw.coordinates.map(([longitude, latitude, aurora]) => ({
      latitude,
      longitude: signedLongitude(longitude),
      probabilityPercent: probabilityAt(latitude, aurora),
    })),
  };
}
