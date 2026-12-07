import { describe, expect, it } from 'vitest';
import { normalizeDegrees, toDegrees, toRadians } from './angles.ts';

describe('angles', () => {
  it('converts degrees to radians and back', () => {
    expect(toRadians(180)).toBeCloseTo(Math.PI);
    expect(toDegrees(Math.PI / 2)).toBeCloseTo(90);
  });

  it.each([
    [0, 0],
    [360, 0],
    [370, 10],
    [-90, 270],
    [-720, 0],
  ])('normalizes %d degrees to %d within [0, 360)', (input, expected) => {
    expect(normalizeDegrees(input)).toBe(expected);
  });
});
