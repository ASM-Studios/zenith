import { describe, expect, it } from 'vitest';
import { twilightBrightness } from './twilight-brightness.ts';

describe('twilightBrightness', () => {
  it('is zero once the Sun is at or below the dark depth', () => {
    expect(twilightBrightness(-18, 18)).toBe(0);
    expect(twilightBrightness(-50, 18)).toBe(0);
  });

  it('is one when the Sun is at or above the horizon', () => {
    expect(twilightBrightness(0, 18)).toBe(1);
    expect(twilightBrightness(40, 18)).toBe(1);
  });

  it('follows the square of the remaining depth', () => {
    expect(twilightBrightness(-9, 18)).toBeCloseTo(0.25, 10);
    expect(twilightBrightness(-9, 12)).toBeCloseTo(0.0625, 10);
  });
});
