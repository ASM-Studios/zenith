import { toRadians } from '../constellations/angles.ts';
import { twilightBrightness } from '../sky-conditions/twilight-brightness.ts';

const NAUTICAL_TWILIGHT_DEGREES = 12;

export function sunBrightness(sunAltitude: number): number {
  return twilightBrightness(sunAltitude, NAUTICAL_TWILIGHT_DEGREES);
}

export function moonBrightness(moonAltitude: number, illuminatedFraction: number): number {
  if (moonAltitude <= 0) {
    return 0;
  }
  return illuminatedFraction * Math.sin(toRadians(moonAltitude));
}
