import { describe, expect, test } from 'vitest';
import { CHART, chartScale } from './chart-scale.ts';

const from = new Date('2026-03-19T23:00:00Z');
const to = new Date('2026-03-20T23:00:00Z');
const curve = (altitudes: number[]) => altitudes.map((altitude, index) => ({ time: index, altitude }));

describe('chart scale', () => {
  test('puts the start and the end of the window on the plot edges', () => {
    const scale = chartScale(from, to, [curve([10])], true);

    expect(scale.x(from.getTime())).toBe(CHART.left);
    expect(scale.x(to.getTime())).toBe(CHART.width - CHART.right);
  });

  test('puts the horizon in the middle of the plot', () => {
    const scale = chartScale(from, to, [curve([60, -60])], true);

    expect(scale.y(0)).toBe((CHART.top + CHART.height - CHART.bottom) / 2);
    expect(scale.y(scale.range)).toBe(CHART.top);
  });

  test('rounds the range up to ten degrees, at least thirty', () => {
    expect(chartScale(from, to, [curve([43, -10])], true).range).toBe(50);
    expect(chartScale(from, to, [curve([4, -2])], true).range).toBe(30);
  });

  test('draws a grid line every thirty degrees on a tall range and every fifteen on a short one', () => {
    expect(chartScale(from, to, [curve([80])], true).gridDegrees).toEqual([-60, -30, 0, 30, 60]);
    expect(chartScale(from, to, [curve([30])], true).gridDegrees).toEqual([-30, -15, 0, 15, 30]);
  });

  test('ticks a fixed day from its start every three hours', () => {
    const { hourTicks } = chartScale(from, to, [curve([10])], true);

    expect(hourTicks).toHaveLength(9);
    expect(hourTicks[0]).toBe(from.getTime());
  });

  test('ticks a rolling window from the next full hour', () => {
    const start = new Date('2026-03-20T10:20:00Z');

    const { hourTicks } = chartScale(start, new Date(start.getTime() + 86_400_000), [curve([10])], false);

    expect(hourTicks[0]).toBe(new Date('2026-03-20T11:00:00Z').getTime());
  });
});
