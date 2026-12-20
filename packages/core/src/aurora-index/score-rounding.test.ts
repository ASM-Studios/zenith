import { describe, expect, it } from 'vitest';
import { roundedScore } from './score-rounding.ts';

describe('roundedScore', () => {
  it('rounds to one decimal', () => {
    expect(roundedScore(33.349)).toBe(33.3);
  });

  it('stays between zero and one hundred', () => {
    expect(roundedScore(-4)).toBe(0);
    expect(roundedScore(250)).toBe(100);
  });
});
