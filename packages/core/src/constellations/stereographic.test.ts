import { describe, expect, it } from 'vitest';
import { projectStereographic } from './stereographic.ts';

const radiusOf = ({ x, y }: { x: number; y: number }): number => Math.hypot(x, y);

describe('projectStereographic', () => {
  it('maps the zenith to the centre of the disc', () => {
    const point = projectStereographic({ altitude: 90, azimuth: 123 });
    expect(point.x).toBeCloseTo(0);
    expect(point.y).toBeCloseTo(0);
  });

  it.each([
    ['north', 0, 0, -1],
    ['east', 90, -1, 0],
    ['south', 180, 0, 1],
    ['west', 270, 1, 0],
  ])('maps the %s horizon to its side of the disc rim', (_side, azimuth, x, y) => {
    const point = projectStereographic({ altitude: 0, azimuth });
    expect(point.x).toBeCloseTo(x);
    expect(point.y).toBeCloseTo(y);
  });

  it('places any star at altitude 0 on the unit circle', () => {
    for (const azimuth of [17, 63, 141, 222, 305, 359]) {
      expect(radiusOf(projectStereographic({ altitude: 0, azimuth }))).toBeCloseTo(1);
    }
  });

  it('places a star at altitude 45 at radius tan(22.5 degrees) inside the disc', () => {
    const radius = radiusOf(projectStereographic({ altitude: 45, azimuth: 200 }));
    expect(radius).toBeCloseTo(Math.tan(Math.PI / 8));
    expect(radius).toBeLessThan(1);
  });
});
