import {
  HemisphericPowerSchema,
  KpSchema,
  offersSpaceWeatherDataType,
  rasterizeAuroraGrid,
  sampleAuroraProbability,
  SolarFlareSchema,
  SolarWindSchema,
  SPACE_WEATHER_DATA_METHODS,
  SPACE_WEATHER_DATA_TYPES,
} from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { createDemoSpaceWeatherProvider } from './provider.ts';

const HOUR_MS = 3_600_000;
const now = new Date('2026-11-24T22:20:00.000Z');
const provider = createDemoSpaceWeatherProvider({ now: () => now });
const at = (instant: Date) => createDemoSpaceWeatherProvider({ now: () => instant });

describe('createDemoSpaceWeatherProvider', () => {
  it('offers every data type under a name that says it is demo data', () => {
    expect(SPACE_WEATHER_DATA_TYPES.filter((type) => !offersSpaceWeatherDataType(provider, type))).toEqual([]);
    expect(provider.attribution.name).toMatch(/demo data/);
  });

  it.each(SPACE_WEATHER_DATA_TYPES)('gives the same %s for the same clock', async (dataType) => {
    const method = SPACE_WEATHER_DATA_METHODS[dataType];

    expect(await provider[method]?.({})).toEqual(await at(now)[method]?.({}));
  });

  it('gives the Kp of the current 3 hour window and the 3 days after it', async () => {
    const kp = KpSchema.parse(await provider.getKp?.({}));

    expect(kp.current.time).toBe('2026-11-24T21:00:00.000Z');
    expect(kp.forecast).toHaveLength(24);
    expect(kp.forecast[0]?.time).toBe('2026-11-25T00:00:00.000Z');
    expect(new Set(kp.forecast.map((entry) => entry.kp)).size).toBeGreaterThan(3);
  });

  it('observes the Kp it forecast', async () => {
    const forecast = (await provider.getKp?.({}))?.forecast[0];
    const later = await at(new Date(now.getTime() + 3 * HOUR_MS)).getKp?.({});

    expect(later?.current.kp).toBe(forecast?.kp);
  });

  it('measures the solar wind at the current minute', async () => {
    expect(SolarWindSchema.parse(await provider.getSolarWind?.({})).time).toBe(now.toISOString());
  });

  it('lists finished flares of the last 7 days, oldest first', async () => {
    const flares = SolarFlareSchema.array().parse(await provider.getFlares?.({}));
    const begins = flares.map((flare) => Date.parse(flare.beginTime));

    expect(flares).toHaveLength(8);
    expect(begins).toEqual(begins.toSorted((first, second) => first - second));
    expect(begins[0]).toBeGreaterThan(now.getTime() - 7 * 24 * HOUR_MS);
    expect(Date.parse(flares.at(-1)?.endTime ?? '')).toBeLessThanOrEqual(now.getTime());
  });

  it('draws an aurora oval around each pole and none at the equator', async () => {
    const grid = await provider.getAuroraGrid?.({});
    const raster = rasterizeAuroraGrid(grid ?? { observationTime: '', forecastTime: '', points: [] });
    const probabilityAt = (latitude: number, longitude: number) =>
      sampleAuroraProbability(raster, { latitude, longitude });

    expect(Math.max(...raster.probabilities.slice(0, 90 * 360))).toBeGreaterThan(20);
    expect(probabilityAt(69.65, 18.96)).toBeGreaterThan(20);
    expect(probabilityAt(0, 0)).toBe(0);
  });

  it('forecasts the aurora for a time after now', async () => {
    const grid = await provider.getAuroraGrid?.({});
    const power = HemisphericPowerSchema.parse(await provider.getHemisphericPower?.({}));

    expect(Date.parse(grid?.observationTime ?? '')).toBeLessThanOrEqual(now.getTime());
    expect(Date.parse(grid?.forecastTime ?? '')).toBeGreaterThan(now.getTime());
    expect(power.forecastTime).toBe(grid?.forecastTime);
  });

  it('follows the system clock unless one is given', async () => {
    const before = Date.now();
    const wind = await createDemoSpaceWeatherProvider().getSolarWind?.({});

    expect(before - Date.parse(wind?.time ?? '')).toBeLessThan(60_000);
  });
});
