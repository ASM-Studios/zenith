import { describe, expect, it } from 'vitest';
import { culminations } from './culmination.ts';
import { minutesBetween, paris, utcDay } from './test-fixtures.ts';

describe('culminations', () => {
  it('matches the Paris culmination of Venus on the 2024 summer solstice', () => {
    const { from, to } = utcDay('2024-06-21');
    const [culmination] = culminations('venus', paris, from, to);
    expect(culmination).toBeDefined();
    expect(minutesBetween(culmination, new Date('2024-06-21T12:12:40Z'))).toBeLessThan(2);
  });

  it('matches the Paris culmination of Jupiter on the 2024 summer solstice', () => {
    const { from, to } = utcDay('2024-06-21');
    const [culmination] = culminations('jupiter', paris, from, to);
    expect(culmination).toBeDefined();
    expect(minutesBetween(culmination, new Date('2024-06-21T10:07:36Z'))).toBeLessThan(2);
  });

  it('finds one culmination per day over a multi-day range', () => {
    const found = culminations('venus', paris, new Date('2024-06-01T00:00:00Z'), new Date('2024-06-04T00:00:00Z'));
    expect(found).toHaveLength(3);
  });

  it('returns nothing for an empty range', () => {
    const instant = new Date('2024-06-21T00:00:00Z');
    expect(culminations('mars', paris, instant, instant)).toEqual([]);
  });
});
