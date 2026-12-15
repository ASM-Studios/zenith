import { describe, expect, test } from 'vitest';
import { formatDateTime } from './ephemeris-format.ts';

describe('date and time format', () => {
  test('shows the wall clock time of the zone rather than UTC', () => {
    const text = formatDateTime(new Date('2026-07-01T20:30:00Z'), 'en-GB', 'Europe/Paris');

    expect(text).toContain('22:30');
    expect(text).not.toContain('20:30');
  });
});
