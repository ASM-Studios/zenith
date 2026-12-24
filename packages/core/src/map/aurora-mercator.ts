import type { AuroraGridPoint } from '../space-weather/aurora-grid.ts';
import { auroraCell, type AuroraRaster } from '../space-weather/aurora-raster.ts';
import { auroraColor } from '../space-weather/aurora-scale.ts';

const COLUMNS = 360;
const LATITUDE_ROWS = 181;
const IMAGE_ROWS = 512;
const CHANNELS = 4;
const HALF_CELL_DEGREES = 0.5;

const MERCATOR_MAX_LATITUDE = 85.0511287798066;

export interface AuroraMercatorImage {
  readonly data: Uint8ClampedArray<ArrayBuffer>;
  readonly width: number;
  readonly height: number;
}

export const AURORA_IMAGE_BOUNDS = {
  south: -MERCATOR_MAX_LATITUDE,
  west: -180 - HALF_CELL_DEGREES,
  north: MERCATOR_MAX_LATITUDE,
  east: 180 - HALF_CELL_DEGREES,
} as const;

function rasterOf(points: readonly AuroraGridPoint[]): Pick<AuroraRaster, 'probabilities'> {
  const probabilities = Array.from({ length: LATITUDE_ROWS * COLUMNS }, () => 0);
  for (const { latitude, longitude, probabilityPercent } of points) {
    const column = (Math.round(longitude) + COLUMNS) % COLUMNS;
    probabilities[(Math.round(latitude) + 90) * COLUMNS + column] = probabilityPercent;
  }
  return { probabilities };
}

function latitudeOfRow(row: number): number {
  const northing = Math.PI * (1 - (2 * (row + 0.5)) / IMAGE_ROWS);
  return (Math.atan(Math.sinh(northing)) * 180) / Math.PI;
}

export function auroraMercatorImage(points: readonly AuroraGridPoint[]): AuroraMercatorImage {
  const raster = rasterOf(points);
  const data = new Uint8ClampedArray(IMAGE_ROWS * COLUMNS * CHANNELS);
  for (let row = 0; row < IMAGE_ROWS; row += 1) {
    const latitude = latitudeOfRow(row);
    const south = Math.floor(latitude);
    const northWeight = latitude - south;
    for (let column = 0; column < COLUMNS; column += 1) {
      const below = auroraCell(raster, south, column - 180);
      const above = auroraCell(raster, south + 1, column - 180);
      data.set(auroraColor(below + (above - below) * northWeight), (row * COLUMNS + column) * CHANNELS);
    }
  }
  return { data, width: COLUMNS, height: IMAGE_ROWS };
}
