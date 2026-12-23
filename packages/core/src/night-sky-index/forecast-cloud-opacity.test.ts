import { describe, expect, it } from 'vitest';
import { stubHourlyForecast } from '../testing/stub-weather-data.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import { forecastCloudOpacity } from './forecast-cloud-opacity.ts';

const layeredHour: HourlyForecast = {
  ...stubHourlyForecast[0],
  cloudCoverPercent: 90,
  cloudCoverLowPercent: 20,
  cloudCoverMidPercent: 50,
  cloudCoverHighPercent: 80,
};

describe('forecastCloudOpacity', () => {
  it('weights the layers and ignores the total cover when every layer is known', () => {
    expect(forecastCloudOpacity(layeredHour)).toBeCloseTo(0.32, 10);
  });

  it.each(['cloudCoverLowPercent', 'cloudCoverMidPercent', 'cloudCoverHighPercent'] as const)(
    'uses the total cover when %s is missing',
    (layer) => {
      expect(forecastCloudOpacity({ ...layeredHour, [layer]: null })).toBeCloseTo(0.9, 10);
    },
  );

  it('is unknown when both a layer and the total cover are missing', () => {
    expect(forecastCloudOpacity({ ...layeredHour, cloudCoverMidPercent: null, cloudCoverPercent: null })).toBeNull();
  });
});
