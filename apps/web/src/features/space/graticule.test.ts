import { describe, expect, test } from 'vitest';
import { graticuleSegments } from './graticule.ts';
import { pointRadii } from './sphere-test-points.ts';

const PARALLEL_POINTS = 360;
const MERIDIAN_POINTS = 180;

function pointAt(positions: Float32Array, index: number): Float32Array {
  return positions.subarray(index * 3, index * 3 + 3);
}

describe('graticule segments', () => {
  test('draws five parallels and twelve meridians every 30 degrees', () => {
    expect(graticuleSegments(1).length / 3).toBe(5 * PARALLEL_POINTS + 12 * MERIDIAN_POINTS);
  });

  test('puts every point on the sphere of the given radius', () => {
    for (const radius of pointRadii(graticuleSegments(2.5))) {
      expect(radius).toBeCloseTo(2.5, 4);
    }
  });

  test('closes each parallel back on its starting point', () => {
    const positions = graticuleSegments(1);
    for (let start = 0; start < 5 * PARALLEL_POINTS; start += PARALLEL_POINTS) {
      const last = pointAt(positions, start + PARALLEL_POINTS - 1);
      pointAt(positions, start).forEach((coordinate, axis) => expect(last[axis]).toBeCloseTo(coordinate, 5));
    }
  });

  test('runs each meridian from pole to pole', () => {
    const positions = graticuleSegments(1);
    for (let start = 5 * PARALLEL_POINTS; start < positions.length / 3; start += MERIDIAN_POINTS) {
      expect(pointAt(positions, start)[1]).toBeCloseTo(-1, 5);
      expect(pointAt(positions, start + MERIDIAN_POINTS - 1)[1]).toBeCloseTo(1, 5);
    }
  });
});
