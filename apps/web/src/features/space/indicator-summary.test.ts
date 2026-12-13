import type { IndicatorHour } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { bestHour } from './indicator-summary.ts';

const hour = (time: string, visibilityPercent: number | null): IndicatorHour => ({
  time,
  visibilityPercent,
  auroraScore: null,
});

describe('bestHour', () => {
  it('picks the hour with the highest visibility', () => {
    const hours = [hour('a', 10), hour('b', 80), hour('c', 40)];

    expect(bestHour(hours)?.time).toBe('b');
  });

  it('skips hours whose visibility is unknown', () => {
    expect(bestHour([hour('a', null), hour('b', 5)])?.time).toBe('b');
  });

  it('finds nothing when every hour is dark or unknown', () => {
    expect(bestHour([hour('a', 0), hour('b', null)])).toBeNull();
    expect(bestHour([])).toBeNull();
  });
});
