import { stubHourlyForecast } from '@zenith/core/testing';
import { describe, expect, test } from 'vitest';
import { comparisonHours, comparisonRows, samplesFrom, unbrokenRuns } from './comparison-samples.ts';

const HOUR_MS = 3_600_000;
const now = new Date('2026-01-15T02:40:00Z');
const at = (hour: number, celsius: number) => ({ time: hour * HOUR_MS, celsius });

describe('comparison samples', () => {
  test('covers 48 hours from the current hour', () => {
    const hours = comparisonHours(now);

    expect(hours).toHaveLength(48);
    expect(hours[0]).toBe(Date.parse('2026-01-15T02:00:00Z'));
  });

  test('drops the hours outside the compared window', () => {
    const samples = samplesFrom(stubHourlyForecast, now);

    expect(samples).toHaveLength(46);
    expect(samples[0]?.time).toBe(Date.parse('2026-01-15T02:00:00Z'));
    expect(samplesFrom(stubHourlyForecast, new Date('2026-01-14T02:00:00Z'))).toHaveLength(26);
  });

  test('reads the same instant written in another offset as the same hour', () => {
    const [hour] = stubHourlyForecast.slice(3);
    const shifted = hour ? [{ ...hour, time: '2026-01-15T05:00:00+02:00' }] : [];

    expect(samplesFrom(shifted, now)[0]?.time).toBe(Date.parse('2026-01-15T03:00:00Z'));
  });

  test('aligns sources by instant and leaves missing hours empty', () => {
    expect(
      comparisonRows([
        [at(1, 5), at(2, 6)],
        [at(2, 7), at(4, 8)],
      ]),
    ).toEqual([
      { time: HOUR_MS, temperatures: [5, null] },
      { time: 2 * HOUR_MS, temperatures: [6, 7] },
      { time: 4 * HOUR_MS, temperatures: [null, 8] },
    ]);
  });

  test('breaks a series where an hour is missing', () => {
    expect(unbrokenRuns([at(1, 5), at(2, 6), at(4, 8)])).toEqual([[at(1, 5), at(2, 6)], [at(4, 8)]]);
    expect(unbrokenRuns([])).toEqual([]);
  });
});
