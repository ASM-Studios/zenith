import { describe, expect, it } from 'vitest';
import { urbanBrightness } from './urban-brightness.ts';

describe('urbanBrightness', () => {
  it('is zero under a dark sky', () => {
    expect(urbanBrightness(0)).toBe(0);
  });

  it('is one half when the artificial sky equals the natural one', () => {
    expect(urbanBrightness(1)).toBe(0.5);
  });

  it('approaches one in a bright city', () => {
    expect(urbanBrightness(1000)).toBeGreaterThan(0.99);
  });
});
