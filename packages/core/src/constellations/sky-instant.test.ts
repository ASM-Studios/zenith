import { describe, expect, test } from 'vitest';
import { fromLocalInputValue, toLocalInputValue } from './sky-instant.ts';

const PARIS = 'Europe/Paris';

describe('sky instant input value', () => {
  test('round trips a winter and a summer instant in Paris', () => {
    for (const iso of ['2026-01-15T18:45:00.000Z', '2026-07-15T21:10:00.000Z']) {
      const instant = new Date(iso);

      expect(fromLocalInputValue(toLocalInputValue(instant, PARIS), PARIS)?.toISOString()).toBe(iso);
    }
  });

  test('formats the wall clock of the zone rather than UTC', () => {
    expect(toLocalInputValue(new Date('2026-07-01T20:30:00Z'), PARIS)).toBe('2026-07-01T22:30');
  });

  test('parses a wall clock with seconds in the zone', () => {
    expect(fromLocalInputValue('2026-01-15T19:45:30', PARIS)?.toISOString()).toBe('2026-01-15T18:45:30.000Z');
  });

  test('jumps from 01:59 to 03:00 across the spring clock change', () => {
    expect(toLocalInputValue(new Date('2026-03-29T00:59:00Z'), PARIS)).toBe('2026-03-29T01:59');
    expect(toLocalInputValue(new Date('2026-03-29T01:00:00Z'), PARIS)).toBe('2026-03-29T03:00');
  });

  test('parses an ambiguous autumn wall clock to an instant showing that wall clock', () => {
    const instant = fromLocalInputValue('2026-10-25T02:30', PARIS);

    expect(['2026-10-25T00:30:00.000Z', '2026-10-25T01:30:00.000Z']).toContain(instant?.toISOString());
    expect(instant && toLocalInputValue(instant, PARIS)).toBe('2026-10-25T02:30');
  });

  test('returns null for an empty or malformed value', () => {
    expect(fromLocalInputValue('', PARIS)).toBeNull();
    expect(fromLocalInputValue('garbage', PARIS)).toBeNull();
    expect(fromLocalInputValue('2026-02-30T10:00', PARIS)).toBeNull();
  });
});
