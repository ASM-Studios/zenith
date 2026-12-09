import { describe, expect, test } from 'vitest';
import { SKY_MAP_VIEW, starRadius, svgCoordinates, toSvgPoint } from './sky-map-scale.ts';

const distanceFromCentre = ({ x, y }: { x: number; y: number }): number =>
  Math.hypot(x - SKY_MAP_VIEW.center, y - SKY_MAP_VIEW.center);

describe('toSvgPoint', () => {
  test('north (0, -1) lands at the top of the horizon circle, east (-1, 0) on the left', () => {
    expect(toSvgPoint({ x: 0, y: -1 })).toEqual({ x: 200, y: 20 });
    expect(toSvgPoint({ x: -1, y: 0 })).toEqual({ x: 20, y: 200 });
  });

  test('the zenith (0, 0) lands at the centre', () => {
    expect(toSvgPoint({ x: 0, y: 0 })).toEqual({ x: 200, y: 200 });
  });

  test('a scale above 1 places a point outside the horizon circle', () => {
    expect(distanceFromCentre(toSvgPoint({ x: 0.6, y: 0.8 }, 1.07))).toBeGreaterThan(SKY_MAP_VIEW.radius);
  });
});

describe('svgCoordinates', () => {
  test('rounds the SVG coordinates to one decimal', () => {
    expect(svgCoordinates({ x: 0.12345, y: -0.5 })).toEqual({ x: '222.2', y: '110.0' });
    expect(svgCoordinates({ x: 0, y: -1 }, 1.07)).toEqual({ x: '200.0', y: '7.4' });
  });
});

describe('starRadius', () => {
  test('brighter stars get a larger radius', () => {
    expect(starRadius(0)).toBeGreaterThan(starRadius(2));
    expect(starRadius(2)).toBeGreaterThan(starRadius(4.5));
  });

  test('radius is clamped for very bright and very faint stars', () => {
    expect(starRadius(-1.5)).toBe(4);
    expect(starRadius(-4.6)).toBe(4);
    expect(starRadius(6)).toBeCloseTo(0.6);
    expect(starRadius(9)).toBeCloseTo(0.6);
  });
});
