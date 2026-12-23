import { moonIllumination } from '../ephemeris/moon-illumination.ts';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { cloudOpacity } from '../sky-conditions/cloud-opacity.ts';
import { siteSky } from '../sky-conditions/site-sky.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import type { SkyVisibilityInput } from './sky-visibility.ts';

export function hourlySkyInputs(
  point: GeoPoint,
  date: Date,
  forecast: HourlyForecast,
  lightPollution: LightPollutionGrid,
): SkyVisibilityInput | null {
  const opacity = cloudOpacity({
    low: forecast.cloudCoverLowPercent,
    mid: forecast.cloudCoverMidPercent,
    high: forecast.cloudCoverHighPercent,
  });
  if (opacity === null) {
    return null;
  }
  return {
    cloudOpacity: opacity,
    ...siteSky(point, date, lightPollution),
    moonIlluminatedFraction: moonIllumination(date).fraction,
  };
}
