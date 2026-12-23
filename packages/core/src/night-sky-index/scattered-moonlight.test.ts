import { describe, expect, it } from 'vitest';
import { scatteredMoonlight } from './scattered-moonlight.ts';

describe('scatteredMoonlight', () => {
  it('is zero while the Moon is at or below the horizon', () => {
    expect(scatteredMoonlight(-5, 0)).toBe(0);
    expect(scatteredMoonlight(0, 0)).toBe(0);
  });

  it.each([
    { moonAltitude: 90, phaseAngle: 0, expected: 0.657073 },
    { moonAltitude: 45, phaseAngle: 0, expected: 0.157915 },
    { moonAltitude: 45, phaseAngle: 60, expected: 0.0357839 },
    { moonAltitude: 30, phaseAngle: 90, expected: 0.00974633 },
    { moonAltitude: 5, phaseAngle: 0, expected: 0.021159 },
  ])(
    'matches Krisciunas and Schaefer at $moonAltitude degrees with a phase angle of $phaseAngle',
    ({ moonAltitude, phaseAngle, expected }) => {
      expect(scatteredMoonlight(moonAltitude, phaseAngle)).toBeCloseTo(expected, 6);
    },
  );

  it('stops growing within one degree of the zenith', () => {
    expect(scatteredMoonlight(90, 0)).toBe(scatteredMoonlight(89, 0));
  });

  it('is negligible at new Moon', () => {
    expect(scatteredMoonlight(60, 180)).toBeLessThan(0.0001);
  });
});
