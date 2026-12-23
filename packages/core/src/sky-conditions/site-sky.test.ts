import { describe, expect, it } from 'vitest';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { siteSky } from './site-sky.ts';

const brightCell: LightPollutionGrid = {
  cellsPerDegree: 1,
  width: 1,
  height: 1,
  north: 49,
  west: 2,
  minRatio: 0.001,
  maxRatio: 1000,
  codes: new Uint8Array([255]),
};
const winterFullMoon = new Date('2026-01-04T00:00:00Z');

describe('siteSky', () => {
  it('gathers the Sun and Moon altitudes and the light pollution of the site', () => {
    const sky = siteSky({ latitude: 48.5, longitude: 2.5 }, winterFullMoon, brightCell);

    expect(sky.sunAltitude).toBeLessThan(-60);
    expect(sky.moonAltitude).toBeGreaterThan(60);
    expect(sky.lightPollutionRatio).toBeCloseTo(1000, 6);
  });

  it('treats a site outside the light pollution grid as dark', () => {
    expect(siteSky({ latitude: 10, longitude: 10 }, winterFullMoon, brightCell).lightPollutionRatio).toBe(0);
  });
});
