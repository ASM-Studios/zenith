import { describe, expect, it } from 'vitest';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { stubHourlyForecast } from '../testing/stub-weather-data.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import { hourlyNightSkyIndex } from './hourly-night-sky-index.ts';

const paris = { latitude: 48.5, longitude: 2.5 };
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
const newMoonMidnight = '2026-02-17T23:00:00Z';
const fullMoonMidnight = '2026-01-04T00:00:00Z';

const clearHour = (time: string): HourlyForecast => ({
  ...stubHourlyForecast[0],
  time,
  cloudCoverPercent: 0,
  cloudCoverLowPercent: 0,
  cloudCoverMidPercent: 0,
  cloudCoverHighPercent: 0,
});
const scoreOf = (forecast: HourlyForecast, grid = darkGrid) =>
  hourlyNightSkyIndex(paris, [forecast], grid)[0]?.nightSkyScore;

describe('hourlyNightSkyIndex', () => {
  it('scores each forecast hour in order from day through civil night to full darkness', () => {
    const times = ['2026-02-17T12:00:00Z', '2026-02-17T18:00:00Z', newMoonMidnight];

    expect(hourlyNightSkyIndex(paris, times.map(clearHour), darkGrid)).toEqual([
      { time: times[0], nightSkyScore: 0 },
      { time: times[1], nightSkyScore: 66.4 },
      { time: times[2], nightSkyScore: 100 },
    ]);
  });

  it('is lowered by a high full Moon', () => {
    expect(scoreOf(clearHour(fullMoonMidnight))).toBeCloseTo(84.1, 1);
  });

  it('is zero under an overcast sky', () => {
    const overcast = { cloudCoverLowPercent: 100, cloudCoverMidPercent: 100, cloudCoverHighPercent: 100 };
    expect(scoreOf({ ...clearHour(newMoonMidnight), ...overcast })).toBe(0);
  });

  it('is almost zero in a bright city', () => {
    expect(scoreOf(clearHour(newMoonMidnight), brightGrid)).toBe(0.1);
  });

  it('uses the total cover when a cloud layer is missing', () => {
    const totalOnly = { cloudCoverPercent: 40, cloudCoverMidPercent: null };
    expect(scoreOf({ ...clearHour(newMoonMidnight), ...totalOnly })).toBe(60);
  });

  it('is unknown without any usable cloud cover', () => {
    const unknown = { cloudCoverPercent: null, cloudCoverMidPercent: null };
    expect(scoreOf({ ...clearHour(newMoonMidnight), ...unknown })).toBeNull();
  });
});
