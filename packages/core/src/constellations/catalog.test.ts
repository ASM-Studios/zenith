import { describe, expect, it } from 'vitest';
import { loadSkyCatalog, parseSkyCatalog } from './catalog.ts';

const BETELGEUSE_HR = 2061;
const BELLATRIX_HR = 1790;

describe('loadSkyCatalog', () => {
  const catalog = loadSkyCatalog();

  it('places Betelgeuse at its J2000 position and magnitude', () => {
    const betelgeuse = catalog.stars.find((star) => star.hr === BETELGEUSE_HR);
    expect(betelgeuse?.raDeg).toBeCloseTo(88.79, 1);
    expect(betelgeuse?.decDeg).toBeCloseTo(7.41, 1);
    expect(betelgeuse?.magnitude).toBeCloseTo(0.5, 1);
  });

  it('links Betelgeuse to Bellatrix in Orion', () => {
    const orionPairs = catalog.lines
      .filter((line) => line.constellation === 'Ori')
      .map((line) => [line.from.hr, line.to.hr].toSorted((a, b) => a - b));
    expect(orionPairs).toContainEqual([BELLATRIX_HR, BETELGEUSE_HR]);
  });

  it('resolves every line endpoint to a catalogued star', () => {
    const catalogued = new Set(catalog.stars);
    expect(catalog.lines.every((line) => catalogued.has(line.from) && catalogued.has(line.to))).toBe(true);
  });

  it('covers nearly all 88 constellations', () => {
    const constellations = new Set(catalog.lines.map((line) => line.constellation));
    expect(constellations.size).toBeGreaterThanOrEqual(85);
    expect(constellations.size).toBeLessThanOrEqual(88);
  });

  it('returns the same catalog on every call', () => {
    expect(loadSkyCatalog()).toBe(catalog);
  });
});

describe('parseSkyCatalog', () => {
  it('rejects a star row with a declination out of range', () => {
    expect(() => parseSkyCatalog([[1, 10, 95, 4]], {})).toThrow(/expected number to be <=90/);
  });

  it('rejects a line whose endpoint is not in the stars', () => {
    expect(() => parseSkyCatalog([[1, 10, 20, 4]], { Ori: [[1, 2]] })).toThrow('unknown star HR 2');
  });
});
