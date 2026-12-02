import type { GeoPoint } from '../weather/geo-point.ts';
import { auroraCell, type AuroraRaster } from './aurora-raster.ts';

function mix(from: number, to: number, ratio: number): number {
  return from + (to - from) * ratio;
}

export function sampleAuroraProbability(raster: AuroraRaster, { latitude, longitude }: GeoPoint): number {
  const clamped = Math.min(90, Math.max(-90, latitude));
  const south = Math.floor(clamped);
  const north = Math.min(90, south + 1);
  const west = Math.floor(longitude);
  const alongRow = (row: number): number =>
    mix(auroraCell(raster, row, west), auroraCell(raster, row, west + 1), longitude - west);
  return Math.round(mix(alongRow(south), alongRow(north), clamped - south) * 10) / 10;
}
