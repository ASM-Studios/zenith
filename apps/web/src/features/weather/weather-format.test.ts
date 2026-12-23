import { describe, expect, test } from 'vitest';
import {
  compassPoint,
  formatDay,
  formatDistance,
  formatHour,
  formatHourMinute,
  formatTemperature,
  formatTime,
  formatWeekday,
} from './weather-format.ts';

describe('weather formatting', () => {
  test('formats temperatures in whole degrees Celsius', () => {
    expect(formatTemperature(-2, 'en')).toBe('-2°C');
    expect(formatTemperature(21.6, 'en')).toBe('22°C');
  });

  test('uses kilometers from 1000 meters and meters below', () => {
    expect(formatDistance(2400, 'en')).toBe('2 km');
    expect(formatDistance(1000, 'en')).toBe('1 km');
    expect(formatDistance(850, 'en')).toBe('850 m');
  });

  test('maps wind degrees to the nearest of 8 compass points', () => {
    expect(compassPoint(0)).toBe('N');
    expect(compassPoint(44)).toBe('NE');
    expect(compassPoint(90)).toBe('E');
    expect(compassPoint(200)).toBe('S');
    expect(compassPoint(338)).toBe('N');
    expect(compassPoint(360)).toBe('N');
  });

  test('formats a time in the given time zone and language', () => {
    expect(formatTime('2026-01-15T22:00:00Z', 'fr', 'UTC')).toContain('22:00');
  });

  test('formats an hour in the given time zone', () => {
    expect(formatHour('2026-01-15T22:00:00Z', 'fr', 'UTC')).toContain('22');
  });

  test('formats hours and minutes without the weekday on a 24 hour clock', () => {
    expect(formatHourMinute('2026-01-15T03:00:00Z', 'en', 'UTC')).toBe('03:00');
    expect(formatHourMinute('2026-01-15T15:00:00Z', 'en', 'UTC')).toBe('15:00');
    expect(formatHourMinute('2026-01-15T00:00:00Z', 'fr', 'UTC')).toBe('00:00');
  });

  test('formats the short weekday of an instant', () => {
    expect(formatWeekday('2026-01-15T03:00:00Z', 'en', 'UTC')).toBe('Thu');
  });

  test('formats a local date as its own day whatever the time zone', () => {
    expect(formatDay('2026-01-15', 'en')).toContain('Thursday');
    expect(formatDay('2026-01-15', 'en')).toContain('15');
  });
});
