import { rasterizeAuroraGrid, type LightPollutionGrid } from '@zenith/core';
import { fullAuroraGrid, stubHourlyForecast } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { buildIndicatorHours, currentIndicatorHour } from './indicator.hours.ts';

const point = { latitude: 10, longitude: 10 };
const raster = rasterizeAuroraGrid(fullAuroraGrid(() => 60));
const lightPollution: LightPollutionGrid = {
  cellsPerDegree: 1,
  width: 1,
  height: 1,
  north: 49,
  west: 2,
  minRatio: 0.001,
  maxRatio: 1000,
  codes: new Uint8Array([1]),
};
const startOfStub = new Date('2026-01-15T00:30:00Z');
const hoursAt = (now: Date, hourly = stubHourlyForecast) =>
  buildIndicatorHours(point, { hourly, raster, lightPollution, now });

const currentAt = (now: Date, hourly = stubHourlyForecast) =>
  currentIndicatorHour(point, { hourly, raster, lightPollution, now });

describe('buildIndicatorHours', () => {
  it('returns 48 hours starting at the current hour', () => {
    const hours = hoursAt(startOfStub);

    expect(hours).toHaveLength(48);
    expect(hours[0]?.time).toBe('2026-01-15T00:00:00.000Z');
  });

  it('drops the hours before the current hour', () => {
    const hours = hoursAt(new Date('2026-01-15T10:30:00Z'));

    expect(hours).toHaveLength(38);
    expect(hours[0]?.time).toBe('2026-01-15T10:00:00.000Z');
  });

  it('gives an aurora score only to hours inside the OVATION forecast window', () => {
    const scored = hoursAt(startOfStub).filter((hour) => hour.auroraScore !== null);

    expect(scored.map((hour) => hour.time)).toEqual(['2026-01-15T00:00:00.000Z']);
  });

  it('is invisible at noon and visible on a clear night', () => {
    const hours = hoursAt(startOfStub);

    expect(hours[12]?.visibilityPercent).toBe(0);
    expect(hours[2]?.visibilityPercent).toBeGreaterThan(50);
  });

  it('lowers the visibility under a cloudy sky at the same hour of the night', () => {
    const hours = hoursAt(startOfStub);
    const clearNight = hours[2]?.visibilityPercent ?? 0;
    const cloudyNight = hours[26]?.visibilityPercent ?? 100;

    expect(cloudyNight).toBeLessThan(clearNight);
  });

  it('leaves an hour unknown when a cloud layer is missing', () => {
    const missing = stubHourlyForecast.map((hour) => Object.assign({}, hour, { cloudCoverMidPercent: null }));

    expect(hoursAt(startOfStub, missing)[0]).toEqual({
      time: '2026-01-15T00:00:00.000Z',
      visibilityPercent: null,
      auroraScore: null,
    });
  });
});

describe('currentIndicatorHour', () => {
  it('is the first hour the indicator route serves', () => {
    expect(currentAt(startOfStub)).toEqual(hoursAt(startOfStub)[0]);
  });

  it('is unknown when the forecast only starts at a later hour', () => {
    expect(currentAt(startOfStub, stubHourlyForecast.slice(1))).toBeUndefined();
  });
});
