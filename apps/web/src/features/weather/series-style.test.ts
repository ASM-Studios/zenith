import { expect, test } from 'vitest';
import { seriesColour, seriesMarker } from './series-style.ts';

test('gives every source its own pair of colour and marker', () => {
  const pairs = Array.from({ length: 8 }, (_, slot) => JSON.stringify([seriesColour(slot), seriesMarker(slot)]));

  expect(new Set(pairs).size).toBe(8);
  expect(new Set([0, 1, 2, 3].map(seriesMarker)).size).toBe(4);
});
