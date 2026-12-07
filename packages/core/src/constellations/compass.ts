import { normalizeDegrees } from './angles.ts';

export type CompassPoint = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';

const COMPASS_POINTS: readonly CompassPoint[] = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];

const SECTOR_DEGREES = 45;

export const compassPoint = (azimuth: number): CompassPoint => {
  const normalised = normalizeDegrees(azimuth);
  const sector = Math.round(normalised / SECTOR_DEGREES) % COMPASS_POINTS.length;
  return COMPASS_POINTS.reduce((selected, label, position) => (position === sector ? label : selected));
};
