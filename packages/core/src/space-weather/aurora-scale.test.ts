import { describe, expect, test } from 'vitest';
import { auroraColor, auroraLegendStops, NO_ACTIVITY_PERCENT, VISIBLE_PERCENT } from './aurora-scale.ts';

describe('auroraColor', () => {
  test.each([
    { case: 'negative clamps to transparent', percent: -5, rgba: [0, 0, 0, 0] },
    { case: 'zero is transparent', percent: 0, rgba: [0, 0, 0, 0] },
    { case: 'just under 2 % is transparent', percent: 1.99, rgba: [0, 0, 0, 0] },
    { case: '2 % starts the faint green', percent: NO_ACTIVITY_PERCENT, rgba: [46, 204, 113, 40] },
    { case: 'the faint green strengthens', percent: 10, rgba: [46, 204, 113, 75] },
    { case: 'just under 18 % is the strongest faint green', percent: 17.99, rgba: [46, 204, 113, 110] },
    { case: '18 % is the visible green', percent: VISIBLE_PERCENT, rgba: [46, 204, 113, 180] },
    { case: 'green blends into yellow', percent: 34, rgba: [144, 200, 64, 198] },
    { case: '50 % is yellow', percent: 50, rgba: [241, 196, 15, 215] },
    { case: 'yellow blends into red', percent: 70, rgba: [236, 136, 38, 228] },
    { case: '90 % is red', percent: 90, rgba: [231, 76, 60, 240] },
    { case: 'above 90 % stays red', percent: 95, rgba: [231, 76, 60, 240] },
    { case: 'above 100 % clamps to red', percent: 150, rgba: [231, 76, 60, 240] },
  ])('$case', ({ percent, rgba }) => {
    expect(auroraColor(percent)).toEqual(rgba);
  });
});

describe('auroraLegendStops', () => {
  test('builds the legend from the same colours as the globe', () => {
    expect(auroraLegendStops).toEqual([
      { percent: 2, color: 'rgb(46 204 113 / 0.16)' },
      { percent: 18, color: 'rgb(46 204 113 / 0.71)' },
      { percent: 50, color: 'rgb(241 196 15 / 0.84)' },
      { percent: 90, color: 'rgb(231 76 60 / 0.94)' },
    ]);
  });
});
