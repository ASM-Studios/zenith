import type { MoonPhase } from '@zenith/core';

const labels: Record<MoonPhase, string> = {
  new: 'New Moon',
  'waxing-crescent': 'Waxing crescent',
  'first-quarter': 'First quarter',
  'waxing-gibbous': 'Waxing gibbous',
  full: 'Full Moon',
  'waning-gibbous': 'Waning gibbous',
  'last-quarter': 'Last quarter',
  'waning-crescent': 'Waning crescent',
};

export const moonPhaseLabel = (phase: MoonPhase): string => labels[phase];
