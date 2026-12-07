import { SiderealTime } from 'astronomy-engine';
import { describe, expect, it } from 'vitest';
import { paris, tromso } from '../ephemeris/test-fixtures.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { Star } from './catalog.ts';
import { loadSkyCatalog } from './catalog.ts';
import { starsHorizontal } from './star-horizontal.ts';

const POLARIS_HR = 424;
const NEAR_J2000 = new Date('2000-01-15T21:00:00Z');

const localSiderealDegrees = (position: GeoPoint, date: Date): number =>
  (((SiderealTime(date) * 15 + position.longitude) % 360) + 360) % 360;

const syntheticStar = (raDeg: number, decDeg: number): Star => ({ hr: 0, raDeg, decDeg, magnitude: 0 });

const horizontalOf = (star: Star, position: GeoPoint, date: Date) => {
  const [result] = starsHorizontal([star], position, date);
  if (result === undefined) throw new Error('missing horizontal position');
  return result;
};

describe('starsHorizontal', () => {
  const polaris = loadSkyCatalog().stars.find((star) => star.hr === POLARIS_HR);
  const dates = ['2026-01-10T22:00:00Z', '2026-04-20T03:00:00Z', '2026-09-05T18:30:00Z'].map((iso) => new Date(iso));

  it.each([
    ['Paris', paris],
    ['Tromso', tromso],
  ])('keeps Polaris at an altitude within 1 degree of the latitude at %s', (_name, position) => {
    if (polaris === undefined) throw new Error('Polaris missing from catalog');
    for (const date of dates) {
      expect(Math.abs(horizontalOf(polaris, position, date).altitude - position.latitude)).toBeLessThan(1);
    }
  });

  it('places a star on the meridian due south at altitude 90 minus the latitude offset', () => {
    const decDeg = 20;
    const star = syntheticStar(localSiderealDegrees(paris, NEAR_J2000), decDeg);
    const { altitude, azimuth } = horizontalOf(star, paris, NEAR_J2000);
    expect(Math.abs(altitude - (90 - Math.abs(paris.latitude - decDeg)))).toBeLessThan(0.5);
    expect(Math.abs(azimuth - 180)).toBeLessThan(0.5);
  });

  it('measures azimuth clockwise from north so an equatorial star six hours before transit is due east', () => {
    const star = syntheticStar((localSiderealDegrees(paris, NEAR_J2000) + 90) % 360, 0);
    const { altitude, azimuth } = horizontalOf(star, paris, NEAR_J2000);
    expect(Math.abs(altitude)).toBeLessThan(1);
    expect(Math.abs(azimuth - 90)).toBeLessThan(0.5);
  });

  it('keeps a star at declination -60 below the horizon of Paris twelve hours apart', () => {
    const star = syntheticStar(100, -60);
    const later = new Date(NEAR_J2000.getTime() + 12 * 3_600_000);
    expect(horizontalOf(star, paris, NEAR_J2000).altitude).toBeLessThan(0);
    expect(horizontalOf(star, paris, later).altitude).toBeLessThan(0);
  });

  it('returns one position per input star in input order', () => {
    const stars = [syntheticStar(10, 80), syntheticStar(200, -80), syntheticStar(50, 0)];
    const positions = starsHorizontal(stars, paris, NEAR_J2000);
    expect(positions).toHaveLength(stars.length);
    expect(positions[0]?.altitude).toBeGreaterThan(0);
    expect(positions[1]?.altitude).toBeLessThan(0);
  });
});
