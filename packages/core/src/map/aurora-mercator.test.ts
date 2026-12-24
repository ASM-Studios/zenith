import { describe, expect, it } from 'vitest';
import type { AuroraGridPoint } from '../space-weather/aurora-grid.ts';
import { AURORA_IMAGE_BOUNDS, auroraMercatorImage } from './aurora-mercator.ts';

function rowOfLatitude(latitude: number, height: number): number {
  const northing = Math.asinh(Math.tan((latitude * Math.PI) / 180));
  return Math.floor(((1 - northing / Math.PI) / 2) * height);
}

function alphaAt(points: AuroraGridPoint[], latitude: number, longitude: number): number {
  const { data, width, height } = auroraMercatorImage(points);
  const column = Math.floor(longitude - AURORA_IMAGE_BOUNDS.west);
  return data[(rowOfLatitude(latitude, height) * width + column) * 4 + 3] ?? -1;
}

const lit = (latitude: number, longitude: number): AuroraGridPoint[] => [
  { latitude, longitude, probabilityPercent: 90 },
];

describe('auroraMercatorImage', () => {
  it.each([
    [65, 20],
    [-68, 140],
    [70, -179],
    [60, 0],
  ])('draws a point at latitude %d and longitude %d where the map shows it', (latitude, longitude) => {
    expect(alphaAt(lit(latitude, longitude), latitude, longitude)).toBeGreaterThan(150);
    expect(alphaAt(lit(latitude, longitude), latitude + 2, longitude)).toBe(0);
    expect(alphaAt(lit(latitude, longitude), latitude, longitude + 2)).toBe(0);
    expect(alphaAt(lit(latitude, longitude), -latitude, longitude)).toBe(0);
  });

  it('draws the antimeridian in the first column', () => {
    expect(alphaAt(lit(65, 180), 65, -180)).toBeGreaterThan(150);
  });

  it('is transparent without any aurora', () => {
    expect(auroraMercatorImage([]).data.every((channel) => channel === 0)).toBe(true);
  });
});
