import type { MoonPhase } from '@zenith/core';
import { expect, test } from 'vitest';
import { moonPhaseLabel } from './moon-phase-label.ts';

test.each([
  ['new', 'New Moon'],
  ['waxing-crescent', 'Waxing crescent'],
  ['first-quarter', 'First quarter'],
  ['waxing-gibbous', 'Waxing gibbous'],
  ['full', 'Full Moon'],
  ['waning-gibbous', 'Waning gibbous'],
  ['last-quarter', 'Last quarter'],
  ['waning-crescent', 'Waning crescent'],
] as [MoonPhase, string][])('names the %s phase %s', (phase, label) => {
  expect(moonPhaseLabel(phase)).toBe(label);
});
