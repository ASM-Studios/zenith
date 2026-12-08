import type { GeoPoint } from '../weather/geo-point.ts';
import type { LightPollutionGrid } from './grid-format.ts';

const DARK = 1;
const FIRST_LEVEL = 2;
const LAST_LEVEL = 255;

export function allSkyLightPollutionRatio(grid: LightPollutionGrid, point: GeoPoint): number | null {
  const row = Math.floor((grid.north - point.latitude) * grid.cellsPerDegree);
  const eastOfWestEdge = (((point.longitude - grid.west) % 360) + 360) % 360;
  const column = Math.floor(eastOfWestEdge * grid.cellsPerDegree);
  if (row < 0 || row >= grid.height || column >= grid.width) {
    return null;
  }
  const code = grid.codes[row * grid.width + column];
  if (!code) {
    return null;
  }
  if (code === DARK) {
    return 0;
  }
  return grid.minRatio * (grid.maxRatio / grid.minRatio) ** ((code - FIRST_LEVEL) / (LAST_LEVEL - FIRST_LEVEL));
}
