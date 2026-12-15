import { describe, expect, test } from 'vitest';
import { dayBounds, localDay, localMidnight, nextDay } from './zoned-day.ts';

describe('zoned day', () => {
  test('starts a winter day in Paris one hour before UTC midnight', () => {
    expect(localMidnight('2026-01-15', 'Europe/Paris').toISOString()).toBe('2026-01-14T23:00:00.000Z');
  });

  test('starts a summer day in Paris two hours before UTC midnight', () => {
    expect(localMidnight('2026-07-15', 'Europe/Paris').toISOString()).toBe('2026-07-14T22:00:00.000Z');
  });

  test('starts a day east of UTC+12 on the previous UTC date', () => {
    expect(localMidnight('2026-01-15', 'Pacific/Auckland').toISOString()).toBe('2026-01-14T11:00:00.000Z');
  });

  test('keeps the 23 hour day of the spring clock change', () => {
    const { from, to } = dayBounds('2026-03-29', 'Europe/Paris');

    expect((to.getTime() - from.getTime()) / 3_600_000).toBe(23);
  });

  test('keeps the 25 hour day of the autumn clock change', () => {
    const { from, to } = dayBounds('2026-10-25', 'Europe/Paris');

    expect((to.getTime() - from.getTime()) / 3_600_000).toBe(25);
  });

  test('names the local day of an instant after midnight in Tokyo', () => {
    expect(localDay(new Date('2026-01-14T16:30:00Z'), 'Asia/Tokyo')).toBe('2026-01-15');
  });

  test('moves to the next day across a month end', () => {
    expect(nextDay('2026-01-31')).toBe('2026-02-01');
  });
});
