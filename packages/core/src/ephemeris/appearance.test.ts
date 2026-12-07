import { describe, expect, it } from 'vitest';
import { planetAppearance } from './appearance.ts';

describe('planetAppearance', () => {
  it('labels Venus the evening star on the 2024 summer solstice', () => {
    const appearance = planetAppearance('venus', new Date('2024-06-21T12:00:00Z'));
    expect(appearance.visibility).toBe('evening');
    expect(appearance.magnitude).toBeCloseTo(-3.93, 1);
    expect(appearance.elongation).toBeCloseTo(4.64, 1);
  });

  it('labels Venus the morning star on 2025-03-23', () => {
    const appearance = planetAppearance('venus', new Date('2025-03-23T12:00:00Z'));
    expect(appearance.visibility).toBe('morning');
    expect(appearance.magnitude).toBeCloseTo(-4.21, 1);
    expect(appearance.elongation).toBeCloseTo(8.41, 1);
  });

  it('labels Mercury the morning star on 2024-12-20', () => {
    const appearance = planetAppearance('mercury', new Date('2024-12-20T12:00:00Z'));
    expect(appearance.visibility).toBe('morning');
    expect(appearance.magnitude).toBeCloseTo(-0.29, 1);
    expect(appearance.elongation).toBeCloseTo(21.28, 1);
  });

  it('gives the magnitude and elongation of Jupiter on the 2024 summer solstice', () => {
    const appearance = planetAppearance('jupiter', new Date('2024-06-21T12:00:00Z'));
    expect(appearance.magnitude).toBeCloseTo(-2.0, 1);
    expect(appearance.elongation).toBeCloseTo(24.49, 1);
  });
});
