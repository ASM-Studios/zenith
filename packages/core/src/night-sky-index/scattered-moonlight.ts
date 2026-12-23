import { toRadians } from '../constellations/angles.ts';

const EXTINCTION = 0.172;
const FULL_MOON_NANOLAMBERTS = 10_000;
const MIN_SEPARATION_DEGREES = 1;

const transmission = (airmass: number): number => 10 ** (-0.4 * EXTINCTION * airmass);

const lunarIlluminance = (phaseAngle: number): number =>
  10 ** (-0.4 * (3.84 + 0.026 * Math.abs(phaseAngle) + 4e-9 * phaseAngle ** 4));

const scatteringFunction = (separationDegrees: number, separationCosine: number): number =>
  10 ** (6.15 - separationDegrees / 40) + 229_086 * (1.06 + separationCosine ** 2);

const moonAirmass = (zenithCosine: number): number => 1 / (zenithCosine + 0.025 * Math.exp(-11 * zenithCosine));

export function scatteredMoonlight(moonAltitude: number, phaseAngle: number): number {
  if (moonAltitude <= 0) {
    return 0;
  }
  const zenithDistance = Math.max(MIN_SEPARATION_DEGREES, 90 - moonAltitude);
  const cosine = Math.cos(toRadians(zenithDistance));
  const nanolamberts =
    scatteringFunction(zenithDistance, cosine) *
    lunarIlluminance(phaseAngle) *
    transmission(moonAirmass(cosine)) *
    (1 - transmission(1));
  return nanolamberts / FULL_MOON_NANOLAMBERTS;
}
