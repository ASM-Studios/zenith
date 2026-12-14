import { bodyAltitude } from '../ephemeris/altitude.ts';
import { moonIllumination } from '../ephemeris/moon-illumination.ts';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { allSkyLightPollutionRatio } from '../light-pollution/ratio-lookup.ts';
import type { AuroraRaster } from '../space-weather/aurora-raster.ts';
import { sampleAuroraProbability } from '../space-weather/aurora-sample.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import { auroraIndex } from './aurora-index.ts';
import { cloudOpacity } from './cloud-opacity.ts';

export interface HourlyAuroraSources {
  raster: AuroraRaster;
  lightPollution: LightPollutionGrid;
}

export function hourlyAuroraIndex(
  point: GeoPoint,
  date: Date,
  forecast: HourlyForecast,
  { raster, lightPollution }: HourlyAuroraSources,
): number | null {
  const opacity = cloudOpacity({
    low: forecast.cloudCoverLowPercent,
    mid: forecast.cloudCoverMidPercent,
    high: forecast.cloudCoverHighPercent,
  });
  if (opacity === null) {
    return null;
  }
  return auroraIndex({
    probabilityPercent: sampleAuroraProbability(raster, point),
    cloudOpacity: opacity,
    sunAltitude: bodyAltitude('sun', point, date),
    moonAltitude: bodyAltitude('moon', point, date),
    moonIlluminatedFraction: moonIllumination(date).fraction,
    lightPollutionRatio: allSkyLightPollutionRatio(lightPollution, point) ?? 0,
  });
}
