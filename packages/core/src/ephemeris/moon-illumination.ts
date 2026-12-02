import { Body, Illumination } from 'astronomy-engine';
import type { MoonIllumination } from './types.ts';

export const moonIllumination = (date: Date): MoonIllumination => {
  const illumination = Illumination(Body.Moon, date);
  return { phaseAngle: illumination.phase_angle, fraction: illumination.phase_fraction };
};
