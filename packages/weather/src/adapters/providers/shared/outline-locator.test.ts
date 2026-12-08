import { describe, expect, it } from 'vitest';
import { createOutlineLocator, type Polygons } from './outline-locator.ts';

const square = (west: number, south: number, size: number): Polygons => [
  [
    [
      [west, south],
      [west + size, south],
      [west + size, south + size],
      [west, south + size],
    ],
  ],
];

const locator = createOutlineLocator<string>(
  [
    ['west', square(0, 0, 1)],
    ['east', square(1, 0, 1)],
    ['wide', square(0, 0, 2)],
  ],
  { boxMarginDegrees: 0.1, shoreToleranceKm: 3 },
);

describe('createOutlineLocator', () => {
  it('gives every outline holding the point', () => {
    expect(locator.locate({ latitude: 0.5, longitude: 0.5 })).toEqual(['west', 'wide']);
    expect(locator.locate({ latitude: 1.5, longitude: 1.5 })).toEqual(['wide']);
  });

  it('gives the nearest outline within the shore tolerance when none holds the point', () => {
    expect(locator.locate({ latitude: 1.5, longitude: 2.02 })).toEqual(['wide']);
  });

  it('gives nothing farther than the tolerance or outside every box', () => {
    expect(locator.locate({ latitude: 1.5, longitude: 2.05 })).toEqual([]);
    expect(locator.locate({ latitude: 10, longitude: 10 })).toEqual([]);
  });

  it('widens each outline box by the margin', () => {
    expect(locator.boxes[0]).toEqual({ south: -0.1, west: -0.1, north: 1.1, east: 1.1 });
  });
});
