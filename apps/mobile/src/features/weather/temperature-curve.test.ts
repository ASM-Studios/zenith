import { describe, expect, it } from 'vitest';
import { curvePath, curvePoints, gradientStops, temperatureColor } from './temperature-curve.ts';

describe('temperature curve points', () => {
  it('puts the hottest hour 10 px from the top and the coldest 10 px from the bottom of the 64 px slot', () => {
    const points = curvePoints([13, 19, 16]);

    expect(points.map((point) => point.y)).toEqual([54, 10, 32]);
  });

  it('centres each point on its card', () => {
    expect(curvePoints([1, 2, 3]).map((point) => point.x)).toEqual([32, 104, 176]);
  });

  it('puts a single temperature in the middle of the slot', () => {
    expect(curvePoints([18])).toEqual([{ x: 32, y: 32 }]);
  });

  it('keeps a flat day flat', () => {
    expect(curvePoints([5, 5, 5]).map((point) => point.y)).toEqual([32, 32, 32]);
  });

  it('gives one point per hour for 48 hours', () => {
    const points = curvePoints(Array.from({ length: 48 }, (_, hour) => hour % 7));

    expect(points).toHaveLength(48);
    expect(points[47]?.x).toBe(47 * 72 + 32);
  });
});

describe('temperature curve path', () => {
  it('is empty without points', () => {
    expect(curvePath([])).toBe('');
  });

  it('is only a move for one point', () => {
    expect(curvePath([{ x: 32, y: 32 }])).toBe('M32 32');
  });

  it('is a straight cubic for two points', () => {
    expect(
      curvePath([
        { x: 0, y: 0 },
        { x: 60, y: 30 },
      ]),
    ).toBe('M0 0 C10 5 50 25 60 30');
  });

  it('draws one cubic segment between each pair of points', () => {
    const path = curvePath(curvePoints(Array.from({ length: 48 }, (_, hour) => Math.sin(hour) * 10)));

    expect(path.startsWith('M32 ')).toBe(true);
    expect(path.split('C')).toHaveLength(48);
  });

  it('passes through every point', () => {
    const points = curvePoints([13, 19, 16]);
    const path = curvePath(points);

    expect(points.every((point) => path.includes(`${point.x} ${point.y}`))).toBe(true);
  });
});

describe('temperature color', () => {
  it('is blue at the minimum and red at the maximum', () => {
    expect(temperatureColor(13, 13, 19)).toBe('#2f7fd8');
    expect(temperatureColor(19, 13, 19)).toBe('#d32f2f');
  });

  it('mixes the two linearly in between', () => {
    expect(temperatureColor(18, 13, 19)).toBe('#b83c4b');
  });

  it('is blue when every temperature is the same', () => {
    expect(temperatureColor(5, 5, 5)).toBe('#2f7fd8');
  });

  it('gives one gradient stop per point from the first to the last', () => {
    const stops = gradientStops([13, 19, 16]);

    expect(stops.map((stop) => stop.offset)).toEqual([0, 0.5, 1]);
    expect(stops.map((stop) => stop.color)).toEqual(['#2f7fd8', '#d32f2f', temperatureColor(16, 13, 19)]);
  });

  it('gives a single stop for a single point', () => {
    expect(gradientStops([18])).toEqual([{ offset: 0, color: '#2f7fd8' }]);
  });
});
