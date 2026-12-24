import { z } from 'zod';
import { InstantSchema, PercentSchema } from '../weather/scalars.ts';
import type { AuroraGrid, AuroraGridPoint } from './aurora-grid.ts';

const COLUMNS = 360;
const ROWS = 181;

export const AuroraRasterSchema = z.object({
  observationTime: InstantSchema,
  forecastTime: InstantSchema,
  probabilities: z.array(PercentSchema).length(COLUMNS * ROWS),
});

export type AuroraRaster = z.infer<typeof AuroraRasterSchema>;

export function signedLongitude(longitude: number): number {
  const column = ((longitude % COLUMNS) + COLUMNS) % COLUMNS;
  return column > COLUMNS / 2 ? column - COLUMNS : column;
}

export function auroraCell(raster: Pick<AuroraRaster, 'probabilities'>, latitude: number, longitude: number): number {
  const column = ((longitude % COLUMNS) + COLUMNS) % COLUMNS;
  return raster.probabilities[(latitude + 90) * COLUMNS + column] ?? 0;
}

export function rasterizeAuroraGrid({ observationTime, forecastTime, points }: AuroraGrid): AuroraRaster {
  const probabilities = Array.from({ length: COLUMNS * ROWS }, () => 0);
  const seen = new Set<number>();
  for (const { latitude, longitude, probabilityPercent } of points) {
    if (Number.isInteger(latitude) && Number.isInteger(longitude)) {
      const index = (latitude + 90) * COLUMNS + ((longitude + COLUMNS) % COLUMNS);
      probabilities[index] = probabilityPercent;
      seen.add(index);
    }
  }
  if (seen.size !== COLUMNS * ROWS) {
    throw new RangeError(`aurora grid covers ${seen.size} of ${COLUMNS * ROWS} one degree cells`);
  }
  return { observationTime, forecastTime, probabilities };
}

export function auroraOvalPoints(raster: AuroraRaster): AuroraGridPoint[] {
  return raster.probabilities.flatMap((probabilityPercent, index) => {
    if (probabilityPercent <= 0) {
      return [];
    }
    return {
      latitude: Math.floor(index / COLUMNS) - 90,
      longitude: signedLongitude(index % COLUMNS),
      probabilityPercent,
    };
  });
}
