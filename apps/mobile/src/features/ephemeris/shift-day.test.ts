import { describe, expect, test } from 'vitest';
import { shiftDay } from './shift-day.ts';

describe('shift day', () => {
  test('goes back over a month boundary', () => {
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28');
  });

  test('goes forward over a year boundary', () => {
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
  });

  test('goes back several days', () => {
    expect(shiftDay('2026-03-02', -3)).toBe('2026-02-27');
  });

  test('stays on the same day for a zero shift', () => {
    expect(shiftDay('2026-03-20', 0)).toBe('2026-03-20');
  });
});
