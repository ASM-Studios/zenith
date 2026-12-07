import { Elongation, Illumination } from 'astronomy-engine';
import { toAstronomyBody } from './astronomy-input.ts';
import type { Planet, PlanetAppearance, Visibility } from './types.ts';

export const planetAppearance = (body: Planet, date: Date): PlanetAppearance => {
  const astronomyBody = toAstronomyBody(body);
  const illumination = Illumination(astronomyBody, date);
  const elongation = Elongation(astronomyBody, date);
  const visibility: Visibility = elongation.visibility === 'morning' ? 'morning' : 'evening';
  return {
    magnitude: illumination.mag,
    elongation: elongation.elongation,
    visibility,
  };
};
