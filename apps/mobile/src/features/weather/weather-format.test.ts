import { describe, expect, it } from 'vitest';
import { conditionLabel, formatDegrees, formatTemperature, formatUpdatedAt } from './weather-format.ts';

describe('weather format', () => {
  it('rounds the temperature to whole degrees', () => {
    expect(formatTemperature(12.4)).toBe('12 °C');
  });

  it('writes the big temperature with the degree sign only', () => {
    expect(formatDegrees(17.6)).toBe('18°');
  });

  it('writes the update time in UTC', () => {
    expect(formatUpdatedAt(new Date('2026-01-15T08:05:00Z'))).toBe('Thu 08:05 AM UTC');
  });

  it('turns a condition into a sentence', () => {
    expect(conditionLabel('partly-cloudy')).toBe('Partly cloudy');
  });
});
