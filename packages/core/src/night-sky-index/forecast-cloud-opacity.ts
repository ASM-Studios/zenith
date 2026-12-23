import { cloudOpacity } from '../sky-conditions/cloud-opacity.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';

export function forecastCloudOpacity(forecast: HourlyForecast): number | null {
  const layered = cloudOpacity({
    low: forecast.cloudCoverLowPercent,
    mid: forecast.cloudCoverMidPercent,
    high: forecast.cloudCoverHighPercent,
  });
  if (layered !== null) {
    return layered;
  }
  return forecast.cloudCoverPercent === null ? null : forecast.cloudCoverPercent / 100;
}
