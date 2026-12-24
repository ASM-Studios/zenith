import { describe, expect, it } from 'vitest';
import { enterTime, formatTimeEntry, isEntryFor } from './time-entry.ts';

const PARIS = 'Europe/Paris';
const current = new Date('2026-12-07T18:00:00Z');

describe('time entry', () => {
  it('shows the local time of the place', () => {
    expect(formatTimeEntry(current, PARIS)).toBe('2026-12-07 19:00');
  });

  it('reads a local date and time typed with a space', () => {
    const entry = enterTime(' 2026-07-01 22:30 ', current, PARIS);

    expect(entry.valid).toBe(true);
    expect(entry.instant.toISOString()).toBe('2026-07-01T20:30:00.000Z');
  });

  it('keeps the unfinished text and the current instant while typing', () => {
    expect(enterTime('2026-07-0', current, PARIS)).toEqual({ text: '2026-07-0', instant: current, valid: false });
  });

  it('refuses a date that does not exist', () => {
    expect(enterTime('2026-02-30 10:00', current, PARIS).valid).toBe(false);
  });

  it('drops the typed text once the map shows another instant', () => {
    const entry = enterTime('2026-07-0', current, PARIS);

    expect(isEntryFor(entry, new Date(current))).toBe(true);
    expect(isEntryFor(entry, new Date('2026-12-07T19:00:00Z'))).toBe(false);
    expect(isEntryFor(null, current)).toBe(false);
  });
});
