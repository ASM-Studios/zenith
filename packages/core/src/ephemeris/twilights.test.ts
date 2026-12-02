import { describe, expect, it } from 'vitest';
import { minutesBetween, paris, utcDay } from './test-fixtures.ts';
import { twilights } from './twilights.ts';
import type { Twilight } from './types.ts';

const winterDay = utcDay('2024-12-21');
const summerDay = utcDay('2024-06-21');

const firstDawn = (kind: Twilight) => twilights(kind, paris, winterDay.from, winterDay.to).dawns[0].getTime();

describe('twilights', () => {
  it('matches the Paris civil dawn of the 2024 winter solstice', () => {
    const { dawns } = twilights('civil', paris, winterDay.from, winterDay.to);
    expect(minutesBetween(dawns[0], new Date('2024-12-21T07:04:00Z'))).toBeLessThan(2);
  });

  it('orders astronomical, nautical and civil dawns through the morning', () => {
    expect(firstDawn('astronomical')).toBeLessThan(firstDawn('nautical'));
    expect(firstDawn('nautical')).toBeLessThan(firstDawn('civil'));
  });

  it('gives a dusk after the dawn of the same day', () => {
    const { dawns, dusks } = twilights('nautical', paris, winterDay.from, winterDay.to);
    expect(dusks[0].getTime()).toBeGreaterThan(dawns[0].getTime());
  });

  it('has no astronomical twilight in Paris at the summer solstice', () => {
    expect(twilights('astronomical', paris, summerDay.from, summerDay.to)).toEqual({ dawns: [], dusks: [] });
  });
});
