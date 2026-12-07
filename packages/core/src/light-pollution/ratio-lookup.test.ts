import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { decodeLightPollutionGrid } from './grid-format.ts';
import { allSkyLightPollutionRatio } from './ratio-lookup.ts';

const bytes = new Uint8Array(gunzipSync(readFileSync(new URL('./fixtures/grid.bin.gz', import.meta.url))));
const grid = decodeLightPollutionGrid(bytes);
const at = (latitude: number, longitude: number) => allSkyLightPollutionRatio(grid, { latitude, longitude });

describe('light pollution grid', () => {
  it('reads the description written by the preprocessing script', () => {
    expect(grid).toMatchObject({ cellsPerDegree: 30, width: 3, height: 2, north: 1, west: 179.95 });
    expect(grid.maxRatio).toBe(1000);
  });

  it('decodes each cell from north to south and west to east', () => {
    expect(at(0.99, 179.96)).toBeNull();
    expect(at(0.99, 179.99)).toBe(0);
    expect(at(0.95, 179.96)).toBeCloseTo(0.001, 6);
    expect(at(0.95, 179.99)).toBeCloseTo(1000, 1);
  });

  it('finds the cells east of the antimeridian', () => {
    expect(at(0.99, -179.98)).toBeCloseTo(0.973, 3);
  });

  it('has no ratio north, south, east or west of the grid', () => {
    expect(at(1.01, 179.99)).toBeNull();
    expect(at(0.9, 179.99)).toBeNull();
    expect(at(0.99, -179.9)).toBeNull();
    expect(at(0.99, 179.9)).toBeNull();
  });

  it('rejects a file that is not a grid, has another version or is cut short', () => {
    const altered = Uint8Array.from(bytes);
    altered[4] = 2;
    expect(() => decodeLightPollutionGrid(new Uint8Array(40))).toThrow('not a grid file');
    expect(() => decodeLightPollutionGrid(altered)).toThrow('unsupported version 2');
    expect(() => decodeLightPollutionGrid(bytes.subarray(0, bytes.length - 1))).toThrow('expected 6 cells, found 5');
  });
});
