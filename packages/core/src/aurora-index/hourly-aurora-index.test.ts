import { describe, expect, it } from 'vitest';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { rasterizeAuroraGrid } from '../space-weather/aurora-raster.ts';
import { fullAuroraGrid } from '../testing/stub-space-weather-data.ts';
import { stubHourlyForecast } from '../testing/stub-weather-data.ts';
import { hourlyAuroraIndex } from './hourly-aurora-index.ts';

const paris = { latitude: 48.5, longitude: 2.5 };
const newMoonNight = new Date('2026-02-17T23:00:00Z');
const noonOfTheSameDay = new Date('2026-02-17T12:00:00Z');
const raster = rasterizeAuroraGrid(fullAuroraGrid(() => 60));
const darkGrid: LightPollutionGrid = {
  cellsPerDegree: 1,
  width: 1,
  height: 1,
  north: 49,
  west: 2,
  minRatio: 0.001,
  maxRatio: 1000,
  codes: new Uint8Array([1]),
};
const brightGrid: LightPollutionGrid = { ...darkGrid, codes: new Uint8Array([255]) };
const clearHour = {
  ...stubHourlyForecast[0],
  cloudCoverLowPercent: 0,
  cloudCoverMidPercent: 0,
  cloudCoverHighPercent: 0,
};

describe('hourlyAuroraIndex', () => {
  it('equals the sampled probability on a dark clear new-moon night', () => {
    expect(hourlyAuroraIndex(paris, newMoonNight, clearHour, { raster, lightPollution: darkGrid })).toBe(60);
  });

  it('is zero at noon', () => {
    expect(hourlyAuroraIndex(paris, noonOfTheSameDay, clearHour, { raster, lightPollution: darkGrid })).toBe(0);
  });

  it('is lower under a bright city sky than under a dark one', () => {
    const dark = hourlyAuroraIndex(paris, newMoonNight, clearHour, { raster, lightPollution: darkGrid });
    const bright = hourlyAuroraIndex(paris, newMoonNight, clearHour, { raster, lightPollution: brightGrid });
    expect(bright).toBeLessThan(dark ?? 0);
  });

  it('is lower under low clouds than under a clear sky', () => {
    const cloudy = { ...clearHour, cloudCoverLowPercent: 100 };
    expect(hourlyAuroraIndex(paris, newMoonNight, cloudy, { raster, lightPollution: darkGrid })).toBe(18);
  });

  it('is unknown when a cloud layer is missing', () => {
    const missing = { ...clearHour, cloudCoverMidPercent: null };
    expect(hourlyAuroraIndex(paris, newMoonNight, missing, { raster, lightPollution: darkGrid })).toBeNull();
  });

  it('treats a point outside the light pollution grid as dark', () => {
    const elsewhere = { latitude: 10, longitude: 10 };
    expect(
      hourlyAuroraIndex(elsewhere, new Date('2026-02-17T23:00:00Z'), clearHour, { raster, lightPollution: darkGrid }),
    ).toBe(60);
  });
});
