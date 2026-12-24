import { expect, test } from 'vitest';
import { comparisonHours } from './comparison-samples.ts';
import { timeTicks } from './comparison-ticks.ts';

test('labels every sixth hour of the place and names each day once', () => {
  const ticks = timeTicks(comparisonHours(new Date('2026-01-15T10:20:00Z')), 'en', 'Asia/Tokyo');

  expect(ticks.map(({ hour }) => hour)).toEqual([
    '00:00',
    '06:00',
    '12:00',
    '18:00',
    '00:00',
    '06:00',
    '12:00',
    '18:00',
  ]);
  expect(ticks.map(({ day }) => day)).toEqual(['Fri', null, null, null, 'Sat', null, null, null]);
});
