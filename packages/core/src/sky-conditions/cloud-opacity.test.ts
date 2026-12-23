import { describe, expect, it } from 'vitest';
import { cloudOpacity } from './cloud-opacity.ts';

describe('cloudOpacity', () => {
  it('is zero under a clear sky', () => {
    expect(cloudOpacity({ low: 0, mid: 0, high: 0 })).toBe(0);
  });

  it('is one under a fully covered sky', () => {
    expect(cloudOpacity({ low: 100, mid: 100, high: 100 })).toBeCloseTo(1, 10);
  });

  it('weights low clouds seven times more than high clouds', () => {
    expect(cloudOpacity({ low: 100, mid: 0, high: 0 })).toBeCloseTo(0.7, 10);
    expect(cloudOpacity({ low: 0, mid: 100, high: 0 })).toBeCloseTo(0.2, 10);
    expect(cloudOpacity({ low: 0, mid: 0, high: 100 })).toBeCloseTo(0.1, 10);
  });

  it('is unknown when a layer is missing', () => {
    expect(cloudOpacity({ low: 10, mid: null, high: 10 })).toBeNull();
    expect(cloudOpacity({ low: null, mid: 10, high: 10 })).toBeNull();
    expect(cloudOpacity({ low: 10, mid: 10, high: null })).toBeNull();
  });
});
