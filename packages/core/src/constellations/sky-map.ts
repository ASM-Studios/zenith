import { bodyHorizontal } from '../ephemeris/body-horizontal.ts';
import { moonIllumination } from '../ephemeris/moon-illumination.ts';
import type { HorizontalPosition } from '../ephemeris/types.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import { loadSkyCatalog } from './catalog.ts';
import type { CompassPoint } from './compass.ts';
import { starsHorizontal } from './star-horizontal.ts';
import { projectStereographic } from './stereographic.ts';
import type { SkyPoint } from './stereographic.ts';

export interface SkyMapStar extends SkyPoint {
  hr: number;
  magnitude: number;
}

export interface SkyMapLine {
  constellation: string;
  from: SkyPoint;
  to: SkyPoint;
}

export interface SkyMapMoon extends SkyPoint {
  fraction: number;
}

export type Cardinal = Extract<CompassPoint, 'N' | 'E' | 'S' | 'W'>;

export interface SkyMapCardinal extends SkyPoint {
  label: Cardinal;
}

export interface SkyMap {
  stars: SkyMapStar[];
  lines: SkyMapLine[];
  moon: SkyMapMoon | null;
  horizonRadius: 1;
  cardinals: SkyMapCardinal[];
}

export interface SkyMapOptions {
  magnitudeLimit?: number;
}

const CARDINAL_AZIMUTHS: readonly (readonly [Cardinal, number])[] = [
  ['N', 0],
  ['E', 90],
  ['S', 180],
  ['W', 270],
];

const isAboveHorizon = (horizontal: HorizontalPosition): boolean => horizontal.altitude >= 0;

const CARDINALS: readonly SkyMapCardinal[] = CARDINAL_AZIMUTHS.map(([label, azimuth]) => {
  const { x, y } = projectStereographic({ altitude: 0, azimuth });
  return { label, x, y };
});

const projectMoon = (position: GeoPoint, date: Date): SkyMapMoon | null => {
  const horizontal = bodyHorizontal('moon', position, date);
  if (!isAboveHorizon(horizontal)) {
    return null;
  }
  return { ...projectStereographic(horizontal), fraction: moonIllumination(date).fraction };
};

export const skyMap = (position: GeoPoint, date: Date, { magnitudeLimit = 6 }: SkyMapOptions = {}): SkyMap => {
  const catalog = loadSkyCatalog();
  const horizontals = starsHorizontal(catalog.stars, position, date);
  const visiblePoints = new Map<number, SkyPoint>();
  const stars: SkyMapStar[] = [];
  catalog.stars.forEach((star, index) => {
    const horizontal = horizontals[index];
    if (!horizontal || !isAboveHorizon(horizontal)) {
      return;
    }
    const point = projectStereographic(horizontal);
    visiblePoints.set(star.hr, point);
    if (star.magnitude <= magnitudeLimit) {
      stars.push({ hr: star.hr, magnitude: star.magnitude, ...point });
    }
  });
  const lines = catalog.lines.flatMap(({ constellation, from, to }) => {
    const fromPoint = visiblePoints.get(from.hr);
    const toPoint = visiblePoints.get(to.hr);
    return fromPoint && toPoint ? [{ constellation, from: fromPoint, to: toPoint }] : [];
  });
  return { stars, lines, moon: projectMoon(position, date), horizonRadius: 1, cardinals: [...CARDINALS] };
};
