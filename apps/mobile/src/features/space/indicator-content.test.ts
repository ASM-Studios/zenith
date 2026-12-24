import type { IndicatorHour } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import {
  indicatorBars,
  indicatorCredits,
  indicatorLabel,
  indicatorRows,
  indicatorSummary,
} from './indicator-content.ts';

const hours: IndicatorHour[] = [
  { time: '2026-12-08T20:00:00.000Z', visibilityPercent: 0, auroraScore: null },
  { time: '2026-12-08T23:00:00.000Z', visibilityPercent: 72.5, auroraScore: 31 },
  { time: '2026-12-09T02:00:00.000Z', visibilityPercent: null, auroraScore: null },
];

describe('indicatorSummary', () => {
  it('names the best hour and how much of the sky is usable', () => {
    expect(indicatorSummary(hours)).toMatch(/^Best sky: .*, 72\.5 % of the sky usable\.$/);
  });

  it('says there is no usable dark sky when every hour is dark or unknown', () => {
    expect(indicatorSummary(hours.filter((hour) => hour.visibilityPercent !== 72.5))).toBe(
      'No usable dark sky in the next 48 hours.',
    );
  });
});

describe('indicatorBars', () => {
  it('draws an unknown visibility as an empty bar and keeps the aurora score', () => {
    expect(indicatorBars(hours).map((bar) => [bar.visibilityPercent, bar.auroraScore])).toEqual([
      [0, null],
      [72.5, 31],
      [0, null],
    ]);
  });
});

describe('indicatorRows', () => {
  it('writes each hour with both values, saying no data when unknown', () => {
    const rows = indicatorRows(hours);

    expect(rows).toHaveLength(3);
    expect(rows[1]).toMatch(/: sky 72\.5 %, aurora 31 %$/);
    expect(rows[2]).toMatch(/: sky No data, aurora No data$/);
  });
});

describe('indicatorLabel', () => {
  it('starts with the chart name and carries the summary and the legend for TalkBack', () => {
    const label = indicatorLabel(hours);

    expect(label.startsWith('Hourly aurora chances. Best sky: ')).toBe(true);
    expect(label).toContain('The narrow bar is the aurora score');
  });
});

describe('indicatorCredits', () => {
  it('credits the weather source, the aurora source and the light pollution data', () => {
    const credits = indicatorCredits('Open-Meteo', 'NOAA SWPC');

    expect(credits.slice(0, 2)).toEqual(['Source: Open-Meteo', 'Aurora: NOAA SWPC']);
    expect(credits[2]).toContain('Earth Observation Group');
  });
});
