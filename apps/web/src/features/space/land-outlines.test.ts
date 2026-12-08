import type { Objects, Topology } from 'topojson-specification';
import { describe, expect, it } from 'vitest';
import { landOutlineSegments } from './land-outlines.ts';
import { pointRadii } from './sphere-test-points.ts';

const singleArc: Topology<Objects> = {
  type: 'Topology',
  arcs: [
    [
      [0, 0],
      [10, 0],
      [10, 10],
    ],
  ],
  objects: {
    land: { type: 'LineString', arcs: [0] },
  },
};

describe('landOutlineSegments', () => {
  it('turns each pair of consecutive points into one segment', () => {
    expect(landOutlineSegments(1, singleArc)).toHaveLength(2 * 6);
  });

  it('places the outline points on the sphere of the given radius', () => {
    for (const radius of pointRadii(landOutlineSegments(3, singleArc))) {
      expect(radius).toBeCloseTo(3, 5);
    }
  });

  it('returns no segment when the topology has no land object', () => {
    expect(landOutlineSegments(1, { ...singleArc, objects: {} })).toHaveLength(0);
  });

  it('draws the Natural Earth land outlines by default', () => {
    const positions = landOutlineSegments(1);
    expect(positions.length).toBeGreaterThan(0);
    expect(positions.length % 6).toBe(0);
  });
});
