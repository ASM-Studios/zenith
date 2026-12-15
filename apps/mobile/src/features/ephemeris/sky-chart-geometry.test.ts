import { CHART, chartScale } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import { curvePath, isWithin, plotBounds } from './sky-chart-geometry.ts';

const from = new Date('2026-03-19T23:00:00Z');
const to = new Date('2026-03-20T23:00:00Z');
const curve = [
  { time: from.getTime(), altitude: 0 },
  { time: to.getTime(), altitude: 30 },
];

describe('sky chart geometry', () => {
  test('draws a curve as a move then lines from the first sample to the last', () => {
    const scale = chartScale(from, to, [curve], true);

    expect(curvePath(curve, scale)).toBe(
      `M${CHART.left.toFixed(1)} ${scale.y(0).toFixed(1)} L${plotBounds.right.toFixed(1)} ${scale.y(30).toFixed(1)}`,
    );
  });

  test('tells whether an instant falls inside the window, bounds included', () => {
    expect(isWithin(from.getTime(), from, to)).toBe(true);
    expect(isWithin(to.getTime() + 1, from, to)).toBe(false);
  });
});
