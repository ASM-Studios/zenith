import { urbanBrightness } from '../sky-conditions/urban-brightness.ts';
import { moonBrightness, sunBrightness } from './sky-brightness.ts';

const MOON_WEIGHT = 0.4;
const URBAN_WEIGHT = 0.5;

export interface SkyVisibilityInput {
  cloudOpacity: number;
  sunAltitude: number;
  moonAltitude: number;
  moonIlluminatedFraction: number;
  lightPollutionRatio: number;
}

export function skyVisibility(input: SkyVisibilityInput): number {
  const skyBrightness =
    sunBrightness(input.sunAltitude) +
    MOON_WEIGHT * moonBrightness(input.moonAltitude, input.moonIlluminatedFraction) +
    URBAN_WEIGHT * urbanBrightness(input.lightPollutionRatio);
  return (1 - input.cloudOpacity) * Math.max(0, 1 - skyBrightness);
}
