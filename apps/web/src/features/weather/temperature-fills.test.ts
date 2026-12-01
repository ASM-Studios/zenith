import { describe, expect, test } from 'vitest';
import { CURVE_HEIGHT } from './curve-size.ts';
import { type CurveSample, temperatureFills } from './temperature-fills.ts';

function samples(...points: [number, number, number][]): CurveSample[] {
  return points.map(([x, y, celsius]) => ({ celsius, point: [x, y] }));
}

describe('temperature fills', () => {
  test('fills below the curve down to the bottom edge when every hour is under 15 °C', () => {
    expect(temperatureFills(samples([0, 10, 5], [100, 40, 2]))).toEqual([
      { cold: true, path: `M0 ${CURVE_HEIGHT} L0 10 L100 40 L100 ${CURVE_HEIGHT} Z` },
    ]);
  });

  test('fills above the curve up to the top edge when every hour is 15 °C or more', () => {
    expect(temperatureFills(samples([0, 40, 15], [100, 10, 25]))).toEqual([
      { cold: false, path: 'M0 0 L0 40 L100 10 L100 0 Z' },
    ]);
  });

  test('switches side where the curve crosses 15 °C', () => {
    expect(temperatureFills(samples([0, 40, 10], [100, 20, 20], [200, 40, 10]))).toEqual([
      { cold: true, path: `M0 ${CURVE_HEIGHT} L0 40 L50 30 L50 ${CURVE_HEIGHT} Z` },
      { cold: false, path: 'M50 0 L50 30 L100 20 L150 30 L150 0 Z' },
      { cold: true, path: `M150 ${CURVE_HEIGHT} L150 30 L200 40 L200 ${CURVE_HEIGHT} Z` },
    ]);
  });

  test('draws nothing for an empty curve', () => {
    expect(temperatureFills([])).toEqual([]);
  });
});
