import { describe, expect, it } from 'vitest';
import { kpLevel } from './kp-level.ts';

describe('kpLevel', () => {
  it.each([
    [0, 'quiet'],
    [2.67, 'quiet'],
    [3, 'unsettled'],
    [4.33, 'active'],
    [5, 'g1'],
    [6.67, 'g2'],
    [7, 'g3'],
    [8.33, 'g4'],
    [9, 'g5'],
  ] as const)('calls a Kp of %s %s', (kp, level) => {
    expect(kpLevel(kp)).toBe(level);
  });
});
