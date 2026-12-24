import { describe, expect, test } from 'vitest';
import { COMPARISON_CHART, comparisonScale } from './comparison-scale.ts';

const hours = [0, 1, 2, 3, 4];
const scaleOf = (...temperatures: number[]) =>
  comparisonScale(
    temperatures.map((celsius, time) => ({ time, celsius })),
    hours,
  );

describe('comparison scale', () => {
  test('rounds the degree lines around the values of every source', () => {
    expect(scaleOf(-3.5, 4.2).degrees).toEqual([-4, -2, 0, 2, 4, 6]);
    expect(scaleOf(-60, 60).degrees).toEqual([-60, -40, -20, 0, 20, 40, 60]);
  });

  test('keeps a readable range for a flat forecast', () => {
    expect(scaleOf(7, 7).degrees).toEqual([7, 8]);
  });

  test('puts the first hour on the left, the last on the right and the warmest line on top', () => {
    const { x, y } = scaleOf(0, 5);

    expect(x(0)).toBe(COMPARISON_CHART.left);
    expect(x(4)).toBe(COMPARISON_CHART.width - COMPARISON_CHART.right);
    expect(y(5)).toBe(COMPARISON_CHART.top);
    expect(y(0)).toBe(COMPARISON_CHART.height - COMPARISON_CHART.bottom);
  });
});
