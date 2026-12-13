import { describe, expect, it } from 'vitest';
import { formatDecimal, formatInstant } from './space-format.ts';

describe('space format', () => {
  it('keeps one decimal by default and none on request', () => {
    expect(formatDecimal(6.25)).toBe('6.3');
    expect(formatDecimal(512.4, 0)).toBe('512');
  });

  it('writes the weekday and the UTC time of an instant', () => {
    expect(formatInstant('2026-12-08T23:30:00.000Z')).toMatch(/^Tue,? 11:30/);
  });
});
