import { describe, expect, it } from 'vitest';
import { minutesBetween, paris, tromso, utcDay } from './test-fixtures.ts';
import { riseSet } from './rise-set.ts';

describe('riseSet', () => {
  it('matches the Paris sunrise and sunset of the 2024 summer solstice', () => {
    const { from, to } = utcDay('2024-06-21');
    const { rises, sets } = riseSet('sun', paris, from, to);
    expect(rises).toHaveLength(1);
    expect(sets).toHaveLength(1);
    expect(minutesBetween(rises[0], new Date('2024-06-21T03:47:00Z'))).toBeLessThan(2);
    expect(minutesBetween(sets[0], new Date('2024-06-21T19:58:00Z'))).toBeLessThan(2);
  });

  it('matches the Paris sunrise and sunset of the 2024 March equinox', () => {
    const { from, to } = utcDay('2024-03-20');
    const { rises, sets } = riseSet('sun', paris, from, to);
    expect(minutesBetween(rises[0], new Date('2024-03-20T05:53:00Z'))).toBeLessThan(2);
    expect(minutesBetween(sets[0], new Date('2024-03-20T18:04:00Z'))).toBeLessThan(2);
  });

  it('lists one sunrise per day over a multi-day range', () => {
    const { rises, sets } = riseSet('sun', paris, new Date('2024-06-01T00:00:00Z'), new Date('2024-06-08T00:00:00Z'));
    expect(rises).toHaveLength(7);
    expect(sets).toHaveLength(7);
  });

  it('returns no rise in the polar night', () => {
    const { from, to } = utcDay('2024-12-21');
    expect(riseSet('sun', tromso, from, to)).toEqual({ rises: [], sets: [] });
  });

  it('returns no set under the midnight sun', () => {
    const { from, to } = utcDay('2024-06-21');
    expect(riseSet('sun', tromso, from, to)).toEqual({ rises: [], sets: [] });
  });

  it('returns nothing for an empty range', () => {
    const instant = new Date('2024-06-21T00:00:00Z');
    expect(riseSet('sun', paris, instant, instant)).toEqual({ rises: [], sets: [] });
  });

  it('matches the Paris rise and set of Venus on the 2024 summer solstice', () => {
    const { from, to } = utcDay('2024-06-21');
    const { rises, sets } = riseSet('venus', paris, from, to);
    expect(rises).toHaveLength(1);
    expect(sets).toHaveLength(1);
    expect(minutesBetween(rises[0], new Date('2024-06-21T04:05:40Z'))).toBeLessThan(2);
    expect(minutesBetween(sets[0], new Date('2024-06-21T20:19:37Z'))).toBeLessThan(2);
  });

  it('puts the Paris moonrise of the December 2024 full moon close to sunset', () => {
    const { from, to } = utcDay('2024-12-15');
    const sun = riseSet('sun', paris, from, to);
    const moon = riseSet('moon', paris, from, to);
    expect(minutesBetween(moon.rises[0], sun.sets[0])).toBeLessThan(90);
  });
});
