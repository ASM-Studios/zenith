import { describe, expect, it } from 'vitest';
import { linesPath, starsPath } from './map-paths.ts';

describe('linesPath', () => {
  it('draws each segment on its own, from end to end', () => {
    const path = linesPath([
      { constellation: 'Ori', from: { x: 0, y: 0 }, to: { x: 0, y: -1 } },
      { constellation: 'Ori', from: { x: 1, y: 0 }, to: { x: -1, y: 0 } },
    ]);

    expect(path).toBe('M200.0 200.0L200.0 20.0M380.0 200.0L20.0 200.0');
  });
});

describe('starsPath', () => {
  it('draws a full circle around the star, larger when brighter', () => {
    const path = starsPath([
      { hr: 1, magnitude: -1.5, x: 0, y: 0 },
      { hr: 2, magnitude: 6, x: 0, y: -1 },
    ]);

    expect(path).toBe(
      'M200.0 200.0m-4.0 0a4.0 4.0 0 1 0 8.0 0a4.0 4.0 0 1 0 -8.0 0' +
        'M200.0 20.0m-0.6 0a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0',
    );
  });
});
