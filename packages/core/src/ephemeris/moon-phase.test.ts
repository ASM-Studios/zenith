import { describe, expect, test } from 'vitest';
import { moonPhase } from './moon-phase.ts';

describe('moon phase', () => {
  test.each([
    [0.01, true, 'new'],
    [0.2, true, 'waxing-crescent'],
    [0.5, true, 'first-quarter'],
    [0.8, true, 'waxing-gibbous'],
    [0.99, false, 'full'],
    [0.8, false, 'waning-gibbous'],
    [0.5, false, 'last-quarter'],
    [0.2, false, 'waning-crescent'],
  ] as const)('names a %s lit moon (waxing %s) %s', (fraction, waxing, phase) => {
    expect(moonPhase(fraction, waxing)).toBe(phase);
  });
});
