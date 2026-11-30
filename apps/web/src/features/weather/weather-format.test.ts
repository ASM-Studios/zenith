import { describe, expect, test } from 'vitest';
import { compassPoint, formatDistance, formatTemperature, formatTime } from './weather-format.ts';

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
});
