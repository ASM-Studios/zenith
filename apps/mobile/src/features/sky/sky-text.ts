import { CONSTELLATION_NAMES, formatClock, isConstellationCode } from '@zenith/core';
import type { CompassPoint } from '@zenith/core';

export const language = 'en';

export const compassWords: Record<CompassPoint, string> = {
  N: 'north',
  NE: 'northeast',
  E: 'east',
  SE: 'southeast',
  S: 'south',
  SW: 'southwest',
  W: 'west',
  NW: 'northwest',
};

export const constellationName = (code: string): string =>
  isConstellationCode(code) ? CONSTELLATION_NAMES[code] : code;

export const clock = (instant: Date, timeZone: string): string => formatClock(instant, language, timeZone);
