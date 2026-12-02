import type { AstroTime } from 'astronomy-engine';

const DAY_MS = 86_400_000;

export type CrossingSearch = (from: Date, limitDays: number) => AstroTime | null;

export const collectCrossings = (search: CrossingSearch, from: Date, to: Date): Date[] => {
  const crossings: Date[] = [];
  let cursor = from;
  for (;;) {
    const limitDays = (to.getTime() - cursor.getTime()) / DAY_MS;
    if (limitDays <= 0) return crossings;
    const found = search(cursor, limitDays);
    if (found === null || found.date > to) return crossings;
    crossings.push(found.date);
    cursor = new Date(found.date.getTime() + 1000);
  }
};

export type DirectedCrossingSearch = (direction: 1 | -1, from: Date, limitDays: number) => AstroTime | null;

export const collectRisingAndSetting = (
  search: DirectedCrossingSearch,
  from: Date,
  to: Date,
): { rising: Date[]; setting: Date[] } => ({
  rising: collectCrossings((start, limitDays) => search(1, start, limitDays), from, to),
  setting: collectCrossings((start, limitDays) => search(-1, start, limitDays), from, to),
});
