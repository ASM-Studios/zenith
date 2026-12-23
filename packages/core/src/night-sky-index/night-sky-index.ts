import { roundedScore } from '../sky-conditions/score-rounding.ts';
import type { SiteSky } from '../sky-conditions/site-sky.ts';
import { twilightBrightness } from '../sky-conditions/twilight-brightness.ts';
import { urbanBrightness } from '../sky-conditions/urban-brightness.ts';
import { scatteredMoonlight } from './scattered-moonlight.ts';

const ASTRONOMICAL_TWILIGHT_DEGREES = 18;
const MOON_WEIGHT = 0.7;

export interface NightSkyIndexInput extends SiteSky {
  cloudOpacity: number;
  moonPhaseAngle: number;
}

export function nightSkyIndex(input: NightSkyIndexInput): number {
  const skyBrightness =
    twilightBrightness(input.sunAltitude, ASTRONOMICAL_TWILIGHT_DEGREES) +
    MOON_WEIGHT * scatteredMoonlight(input.moonAltitude, input.moonPhaseAngle) +
    urbanBrightness(input.lightPollutionRatio);
  return roundedScore(100 * (1 - input.cloudOpacity) * Math.max(0, 1 - skyBrightness));
}
