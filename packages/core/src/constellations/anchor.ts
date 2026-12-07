import type { EquatorialPosition } from '../ephemeris/types.ts';
import { normalizeDegrees, toDegrees, toRadians } from './angles.ts';
import type { SkyCatalog, Star } from './catalog.ts';

export interface ConstellationAnchor extends EquatorialPosition {
  constellation: string;
}

const meanDirection = (constellation: string, stars: Iterable<Star>): ConstellationAnchor => {
  let x = 0;
  let y = 0;
  let z = 0;
  for (const { raDeg, decDeg } of stars) {
    const cosDec = Math.cos(toRadians(decDeg));
    x += cosDec * Math.cos(toRadians(raDeg));
    y += cosDec * Math.sin(toRadians(raDeg));
    z += Math.sin(toRadians(decDeg));
  }
  const raDeg = normalizeDegrees(toDegrees(Math.atan2(y, x)));
  const decDeg = toDegrees(Math.atan2(z, Math.hypot(x, y)));
  return { constellation, raDeg, decDeg };
};

export const constellationAnchors = (catalog: SkyCatalog): ConstellationAnchor[] => {
  const starsByConstellation = new Map<string, Set<Star>>();
  for (const { constellation, from, to } of catalog.lines) {
    const stars = starsByConstellation.get(constellation) ?? new Set<Star>();
    stars.add(from).add(to);
    starsByConstellation.set(constellation, stars);
  }
  return [...starsByConstellation].map(([constellation, stars]) => meanDirection(constellation, stars));
};
