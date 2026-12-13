import { toRadians } from '../constellations/angles.ts';

const NAUTICAL_TWILIGHT_DEGREES = 12;

export function sunBrightness(sunAltitude: number): number {
  const fraction = Math.min(1, Math.max(0, (sunAltitude + NAUTICAL_TWILIGHT_DEGREES) / NAUTICAL_TWILIGHT_DEGREES));
  return fraction ** 2;
}

export function moonBrightness(moonAltitude: number, illuminatedFraction: number): number {
  if (moonAltitude <= 0) {
    return 0;
  }
  return illuminatedFraction * Math.sin(toRadians(moonAltitude));
}

export function urbanBrightness(lightPollutionRatio: number): number {
  return lightPollutionRatio / (1 + lightPollutionRatio);
}
