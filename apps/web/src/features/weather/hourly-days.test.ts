import { describe, expect, test } from 'vitest';
import { dayMarkers } from './hourly-days.ts';

const HOURS = [
  '2026-01-15T22:00:00Z',
  '2026-01-15T23:00:00Z',
  '2026-01-16T00:00:00Z',
  '2026-01-16T01:00:00Z',
  '2026-01-16T02:00:00Z',
];

describe('hourly day markers', () => {
  test('marks the first hour with its weekday', () => {
    expect(dayMarkers(HOURS.slice(0, 1), 'en', 'UTC')).toEqual(['Thu']);
  });

  test('marks only the hours where the local day changes', () => {
    expect(dayMarkers(HOURS, 'en', 'UTC')).toEqual(['Thu', null, 'Fri', null, null]);
  });

  test('reads the day in the given time zone', () => {
    expect(dayMarkers(HOURS, 'en', 'Asia/Tokyo')).toEqual(['Fri', null, null, null, null]);
  });

  test('returns no marker for no hours', () => {
    expect(dayMarkers([], 'en', 'UTC')).toEqual([]);
  });
});
