import { describe, expect, it } from 'vitest';
import { moonIllumination } from './moon-illumination.ts';

describe('moonIllumination', () => {
  it('is unlit with a phase angle near 180 at the April 2024 new moon', () => {
    const { phaseAngle, fraction } = moonIllumination(new Date('2024-04-08T18:21:00Z'));
    expect(fraction).toBeLessThan(0.01);
    expect(phaseAngle).toBeGreaterThan(175);
  });

  it('is fully lit with a phase angle near 0 at the December 2024 full moon', () => {
    const { phaseAngle, fraction } = moonIllumination(new Date('2024-12-15T09:02:00Z'));
    expect(fraction).toBeGreaterThan(0.99);
    expect(phaseAngle).toBeLessThan(10);
  });

  it('is half lit at the first quarter of January 2025', () => {
    const { phaseAngle, fraction } = moonIllumination(new Date('2025-01-06T23:56:00Z'));
    expect(fraction).toBeCloseTo(0.5, 1);
    expect(phaseAngle).toBeCloseTo(90, -1);
  });
});
