import { describe, expect, it } from 'vitest';
import { bodyAltitude } from './altitude.ts';
import { equatorOrigin, paris } from './test-fixtures.ts';

describe('bodyAltitude', () => {
  it('puts the Sun near the zenith on the equator at the March equinox noon', () => {
    expect(bodyAltitude('sun', equatorOrigin, new Date('2024-03-20T12:07:00Z'))).toBeCloseTo(89.8, 0);
  });

  it('puts the Paris Sun at the expected noon height of the summer solstice', () => {
    expect(bodyAltitude('sun', paris, new Date('2024-06-21T11:52:00Z'))).toBeCloseTo(64.6, 0);
  });

  it('keeps the Sun below the horizon at Paris midnight in winter', () => {
    expect(bodyAltitude('sun', paris, new Date('2024-12-21T23:00:00Z'))).toBeLessThan(-18);
  });

  it('puts the full Moon high over Paris at midnight in winter', () => {
    expect(bodyAltitude('moon', paris, new Date('2024-12-15T23:30:00Z'))).toBeGreaterThan(55);
  });

  it('puts Venus at its culmination height over Paris on the 2024 summer solstice', () => {
    expect(bodyAltitude('venus', paris, new Date('2024-06-21T12:12:40Z'))).toBeCloseTo(65.08, 1);
  });
});
