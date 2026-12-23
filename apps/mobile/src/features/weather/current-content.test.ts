import { stubCurrentConditions } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { currentHeadline, currentRows } from './current-content.ts';

describe('current content', () => {
  it('names the temperature and the condition in the headline', () => {
    expect(currentHeadline({ ...stubCurrentConditions, temperatureCelsius: 7.6, condition: 'heavy-rain' })).toEqual({
      degrees: '8°',
      condition: 'Heavy rain',
    });
  });

  it('leaves out the measurements the source does not give', () => {
    const rows = currentRows({
      ...stubCurrentConditions,
      apparentTemperatureCelsius: null,
      relativeHumidityPercent: null,
      windSpeedKmh: 12,
      pressureHpa: null,
      precipitationMm: null,
      cloudCoverPercent: null,
      uvIndex: null,
    });

    expect(rows).toEqual(['Wind 12 km/h']);
  });

  it('lists every measurement the source gives', () => {
    const rows = currentRows({
      ...stubCurrentConditions,
      apparentTemperatureCelsius: 3.2,
      relativeHumidityPercent: 80,
      windSpeedKmh: 12,
      pressureHpa: 1013,
      precipitationMm: 0.4,
      cloudCoverPercent: 60,
      uvIndex: 2,
    });

    expect(rows).toEqual([
      'Feels like 3 °C',
      'Humidity 80 %',
      'Wind 12 km/h',
      'Pressure 1,013 hPa',
      'Precipitation 0.4 mm',
      'Cloud cover 60 %',
      'UV index 2',
    ]);
  });

  it('gives no row when the source measures nothing more than the temperature', () => {
    const rows = currentRows({
      ...stubCurrentConditions,
      apparentTemperatureCelsius: null,
      relativeHumidityPercent: null,
      windSpeedKmh: null,
      pressureHpa: null,
      precipitationMm: null,
      cloudCoverPercent: null,
      uvIndex: null,
    });

    expect(rows).toEqual([]);
  });
});
