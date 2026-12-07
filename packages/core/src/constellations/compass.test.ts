import { describe, expect, it } from 'vitest';
import { compassPoint } from './compass.ts';

describe('compassPoint', () => {
  it.each([0, 359.9, 360])('gives N for an azimuth of %s degrees', (azimuth) => {
    expect(compassPoint(azimuth)).toBe('N');
  });

  it.each([
    [22.5, 'NE'],
    [90, 'E'],
    [225, 'SW'],
    [337.4, 'NW'],
  ])('gives the sector centred label for an azimuth of %s degrees', (azimuth, label) => {
    expect(compassPoint(azimuth)).toBe(label);
  });

  it('wraps a negative azimuth of -90 degrees to W', () => {
    expect(compassPoint(-90)).toBe('W');
  });
});
