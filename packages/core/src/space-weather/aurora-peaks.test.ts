import type { AuroraGridPoint } from './aurora-grid.ts';
import { describe, expect, test } from 'vitest';
import { auroraPeaks } from './aurora-peaks.ts';

const point = (latitude: number, longitude: number, probabilityPercent: number): AuroraGridPoint => ({
  latitude,
  longitude,
  probabilityPercent,
});

describe('auroraPeaks', () => {
  test('finds the strongest point of each hemisphere', () => {
    const points = [point(60, 10, 20), point(70, 20, 45), point(-65, 30, 15), point(-70, 40, 30), point(65, 50, 5)];
    expect(auroraPeaks(points)).toEqual({ north: point(70, 20, 45), south: point(-70, 40, 30) });
  });

  test('reports no peak for a hemisphere without points', () => {
    expect(auroraPeaks([point(60, 10, 20)])).toEqual({ north: point(60, 10, 20), south: null });
    expect(auroraPeaks([])).toEqual({ north: null, south: null });
  });

  test('ignores points on the equator', () => {
    expect(auroraPeaks([point(0, 10, 99)])).toEqual({ north: null, south: null });
  });

  test('keeps the first point on a tie', () => {
    const first = point(-60, 10, 40);
    const peaks = auroraPeaks([first, point(-70, 20, 40)]);
    expect(peaks.south).toBe(first);
  });
});
