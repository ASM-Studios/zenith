import { describe, expect, it } from 'vitest';
import { fullAuroraGrid } from '../testing/stub-space-weather-data.ts';
import type { AuroraGrid } from './aurora-grid.ts';
import { auroraCell, AuroraRasterSchema, auroraOvalPoints, rasterizeAuroraGrid } from './aurora-raster.ts';
import { sampleAuroraProbability } from './aurora-sample.ts';

const lit: Record<string, number> = { '60,10': 40, '60,11': 60, '61,10': 20, '60,-1': 30, '90,0': 8, '-70,-120': 5 };

const points = fullAuroraGrid((latitude, longitude) => lit[`${latitude},${longitude}`] ?? 0).points;

const grid: AuroraGrid = { observationTime: '2026-01-15T00:00:00Z', forecastTime: '2026-01-15T00:45:00Z', points };
const raster = rasterizeAuroraGrid(grid);

describe('aurora raster', () => {
  it('keeps every cell and both times', () => {
    expect(AuroraRasterSchema.parse(raster)).toMatchObject({ forecastTime: grid.forecastTime });
    expect(auroraCell(raster, -70, -120)).toBe(5);
    expect(auroraCell(raster, -70, 240)).toBe(5);
  });

  it('reads a latitude outside the grid as no aurora', () => {
    expect(auroraCell(raster, 95, 0)).toBe(0);
  });

  it('refuses a grid with missing cells', () => {
    expect(() => rasterizeAuroraGrid({ ...grid, points: points.slice(1) })).toThrow(RangeError);
  });

  it('lists only the lit cells as the oval', () => {
    const oval = auroraOvalPoints(raster);

    expect(oval).toHaveLength(Object.keys(lit).length);
    expect(oval).toContainEqual({ latitude: -70, longitude: -120, probabilityPercent: 5 });
  });
});

describe('sampleAuroraProbability', () => {
  it.each([
    ['returns the cell value on a grid node', 60, 10, 40],
    ['interpolates between two longitudes', 60, 10.5, 50],
    ['interpolates between two latitudes', 60.5, 10, 30],
    ['wraps west of the Greenwich meridian', 60, -0.5, 15],
    ['reads the pole', 90, 0, 8],
    ['clamps a latitude past the pole', 91, 0, 8],
  ])('%s', (_name, latitude, longitude, expected) => {
    expect(sampleAuroraProbability(raster, { latitude, longitude })).toBe(expected);
  });
});
