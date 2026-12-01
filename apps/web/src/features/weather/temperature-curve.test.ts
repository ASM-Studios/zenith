import { describe, expect, test } from 'vitest';
import { HOURLY_CARD_GAP, HOURLY_CARD_WIDTH } from './hourly-layout.ts';
import { CURVE_BOTTOM, CURVE_TOP, curveGeometry, curveHeights } from './temperature-curve.ts';

function pointsOf(temperatures: number[]): [number, number][] {
  return curveGeometry(temperatures)
    .path.split(/[ML]/)
    .filter(Boolean)
    .map((point) => {
      const [x = Number.NaN, y = Number.NaN] = point.trim().split(' ').map(Number);
      return [x, y];
    });
}

describe('temperature curve geometry', () => {
  test('places one point at the centre of each hourly card', () => {
    const step = HOURLY_CARD_WIDTH + HOURLY_CARD_GAP;

    expect(pointsOf([1, 2, 3]).map(([x]) => x)).toEqual([
      HOURLY_CARD_WIDTH / 2,
      step + HOURLY_CARD_WIDTH / 2,
      2 * step + HOURLY_CARD_WIDTH / 2,
    ]);
  });

  test('puts the warmest hour at the top and the coldest at the bottom', () => {
    expect(pointsOf([10, 20, 15]).map(([, y]) => y)).toEqual([CURVE_BOTTOM, CURVE_TOP, (CURVE_TOP + CURVE_BOTTOM) / 2]);
  });

  test('draws a flat forecast as a line at mid-height', () => {
    expect(curveHeights([7, 7])).toEqual([(CURVE_TOP + CURVE_BOTTOM) / 2, (CURVE_TOP + CURVE_BOTTOM) / 2]);
  });

  test('puts one vertical tick on each hour', () => {
    const { ticks, path } = curveGeometry([4, 9]);

    expect(ticks).toEqual(pointsOf([4, 9]).map(([x]) => x));
    expect(path).toContain(`M${ticks[0]} `);
  });

  test('spans every card except the trailing gap', () => {
    expect(curveGeometry([1, 2]).width).toBe(2 * HOURLY_CARD_WIDTH + HOURLY_CARD_GAP);
  });

  test('colours the gradient from the warmest hue at the top to the coldest at the bottom', () => {
    const { stops } = curveGeometry([0, 30]);

    expect(stops[0]).toEqual({ offset: 0, hue: 0 });
    expect(stops[2]).toEqual({ offset: 0.5, hue: 120 });
    expect(stops.at(-1)).toEqual({ offset: 1, hue: 240 });
  });

  test('fills the cold and warm stretches of the curve on opposite sides', () => {
    expect(curveGeometry([10, 20]).fills.map(({ cold }) => cold)).toEqual([true, false]);
  });
});
