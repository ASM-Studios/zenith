import { stubDailyForecast } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { dailyRows } from './daily-content.ts';

const day = stubDailyForecast[0]!;

describe('daily rows', () => {
  it('gives one row for each of the first 7 days', () => {
    expect(dailyRows(Array.from({ length: 10 }, () => day))).toHaveLength(7);
  });

  it('gives the day, the icon, the temperature range and the chance of rain', () => {
    expect(
      dailyRows([
        {
          ...day,
          date: '2026-01-15',
          temperatureMinCelsius: -1.2,
          temperatureMaxCelsius: 5.6,
          condition: 'snow',
          precipitationProbabilityMaxPercent: 70,
        },
      ])[0],
    ).toMatchObject({ day: 'Thu, Jan 15', icon: 'cloud-snow', min: '-1°', max: '6°', rain: '70%' });
  });

  it('places each range bar within the coldest and hottest of the week', () => {
    const rows = dailyRows([
      { ...day, date: '2026-01-15', temperatureMinCelsius: 0, temperatureMaxCelsius: 10 },
      { ...day, date: '2026-01-16', temperatureMinCelsius: 5, temperatureMaxCelsius: 20 },
    ]);

    expect(rows.map((row) => [row.barStart, row.barEnd])).toEqual([
      [0, 0.5],
      [0.25, 1],
    ]);
  });

  it('fills the bar when every temperature is the same', () => {
    const [row] = dailyRows([{ ...day, temperatureMinCelsius: 5, temperatureMaxCelsius: 5 }]);

    expect([row?.barStart, row?.barEnd]).toEqual([0, 1]);
  });

  it('leaves out the chance of rain when the source does not give it', () => {
    expect(dailyRows([{ ...day, precipitationProbabilityMaxPercent: null }])[0]?.rain).toBeNull();
  });
});
