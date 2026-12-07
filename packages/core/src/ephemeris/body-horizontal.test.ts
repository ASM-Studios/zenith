import { describe, expect, it } from 'vitest';
import { bodyHorizontal } from './body-horizontal.ts';
import { paris } from './test-fixtures.ts';

describe('bodyHorizontal', () => {
  it('puts the Paris Sun due south at its summer solstice noon height', () => {
    const sun = bodyHorizontal('sun', paris, new Date('2024-06-21T11:52:00Z'));
    expect(Math.abs(sun.azimuth - 180)).toBeLessThan(2);
    expect(sun.altitude).toBeCloseTo(64.6, 0);
  });

  it('puts the Paris Sun in the east on an equinox morning', () => {
    const sun = bodyHorizontal('sun', paris, new Date('2024-03-20T06:00:00Z'));
    expect(sun.azimuth).toBeGreaterThan(60);
    expect(sun.azimuth).toBeLessThan(120);
  });

  it('keeps the Moon azimuth within a full turn', () => {
    const moon = bodyHorizontal('moon', paris, new Date('2024-12-15T23:30:00Z'));
    expect(moon.azimuth).toBeGreaterThanOrEqual(0);
    expect(moon.azimuth).toBeLessThan(360);
  });
});
