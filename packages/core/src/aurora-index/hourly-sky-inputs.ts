import { bodyAltitude } from '../ephemeris/altitude.ts';
import { moonIllumination } from '../ephemeris/moon-illumination.ts';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { allSkyLightPollutionRatio } from '../light-pollution/ratio-lookup.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import { cloudOpacity } from './cloud-opacity.ts';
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
    sunAltitude: bodyAltitude('sun', point, date),
    moonAltitude: bodyAltitude('moon', point, date),
    moonIlluminatedFraction: moonIllumination(date).fraction,
    lightPollutionRatio: allSkyLightPollutionRatio(lightPollution, point) ?? 0,
  };
}
