import { describe, expect, it } from 'vitest';
import { IndicatorHourSchema } from './indicator-hour.ts';

describe('IndicatorHourSchema', () => {
  it('accepts an hour without a visibility or an aurora score', () => {
    const hour = { time: '2026-01-15T00:00:00.000Z', visibilityPercent: null, auroraScore: null };
    expect(IndicatorHourSchema.parse(hour)).toEqual(hour);
  });

  it('rejects a score above 100', () => {
    const hour = { time: '2026-01-15T00:00:00.000Z', visibilityPercent: 101, auroraScore: null };
    expect(IndicatorHourSchema.safeParse(hour).success).toBe(false);
  });
});
