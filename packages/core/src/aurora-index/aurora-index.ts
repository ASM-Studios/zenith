import { moonBrightness, sunBrightness, urbanBrightness } from './sky-brightness.ts';

const MOON_WEIGHT = 0.4;
const URBAN_WEIGHT = 0.5;

export interface AuroraIndexInput {
  probabilityPercent: number;
  cloudOpacity: number;
  sunAltitude: number;
  moonAltitude: number;
  moonIlluminatedFraction: number;
  lightPollutionRatio: number;
}

export function auroraIndex(input: AuroraIndexInput): number {
  const skyBrightness =
    sunBrightness(input.sunAltitude) +
    MOON_WEIGHT * moonBrightness(input.moonAltitude, input.moonIlluminatedFraction) +
    URBAN_WEIGHT * urbanBrightness(input.lightPollutionRatio);
  const visibility = (1 - input.cloudOpacity) * Math.max(0, 1 - skyBrightness);
  const score = visibility * input.probabilityPercent;
  return Math.round(Math.min(100, Math.max(0, score)) * 10) / 10;
}
