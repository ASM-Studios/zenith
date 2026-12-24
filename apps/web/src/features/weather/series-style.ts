import type { CSSProperties } from 'react';
import { cssVariables } from './css-variables.ts';

const MARKERS = [
  'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z',
  'M-4 -4H4V4H-4Z',
  'M0 -5.5L5 4H-5Z',
  'M0 -5.5L5.5 0L0 5.5L-5.5 0Z',
] as const;
const COLOURS = MARKERS.length;

export function seriesColour(slot: number): CSSProperties {
  return cssVariables({ '--series': `var(--series-${(slot % COLOURS) + 1})` });
}

export function seriesMarker(slot: number): string | undefined {
  return MARKERS[(slot + Math.floor(slot / COLOURS)) % MARKERS.length];
}
