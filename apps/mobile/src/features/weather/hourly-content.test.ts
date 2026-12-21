import { stubHourlyForecast } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { HOURLY_TITLE, hourlyCards } from './hourly-content.ts';

const hour = stubHourlyForecast[0]!;

function hours(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    ...hour,
    time: new Date(Date.parse('2026-01-15T08:00:00Z') + index * 3_600_000).toISOString(),
  }));
}

describe('hourly cards', () => {
  it('gives one card for each of the first 48 hours', () => {
    expect(hourlyCards(hours(60))).toHaveLength(48);
  });

  it('labels the first card Now and the others with their UTC hour', () => {
    expect(hourlyCards(hours(3)).map((card) => [card.hour, card.now])).toEqual([
      ['Now', true],
      ['9h', false],
      ['10h', false],
    ]);
  });

  it('gives the temperature, the icon and the chance of rain', () => {
    expect(
      hourlyCards([{ ...hour, temperatureCelsius: 4.4, condition: 'cloudy', precipitationProbabilityPercent: 30 }])[0],
    ).toMatchObject({ temperature: '4°', icon: 'cloud', rain: '30%' });
  });

  it('leaves out the chance of rain when the source does not give it', () => {
    expect(hourlyCards([{ ...hour, precipitationProbabilityPercent: null }])[0]?.rain).toBeNull();
  });
});

describe('hourly title', () => {
  it('says that the hours are in UTC', () => {
    expect(HOURLY_TITLE).toBe('Next 48 hours (UTC)');
  });
});
