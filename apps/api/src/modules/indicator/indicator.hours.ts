import {
  auroraIndex,
  hourlySkyInputs,
  roundedScore,
  sampleAuroraProbability,
  skyVisibility,
  type AuroraRaster,
  type GeoPoint,
  type HourlyForecast,
  type IndicatorHour,
  type LightPollutionGrid,
} from '@zenith/core';

const HOUR_MS = 3_600_000;
export const INDICATOR_HOURS = 48;

export interface IndicatorSources {
  hourly: readonly HourlyForecast[];
  raster: AuroraRaster;
  lightPollution: LightPollutionGrid;
  now: Date;
}

export function buildIndicatorHours(
  point: GeoPoint,
  { hourly, raster, lightPollution, now }: IndicatorSources,
): IndicatorHour[] {
  const currentHour = Math.floor(now.getTime() / HOUR_MS) * HOUR_MS;
  const ovationEnd = Date.parse(raster.forecastTime);
  return hourly
    .filter((forecast) => Date.parse(forecast.time) >= currentHour)
    .slice(0, INDICATOR_HOURS)
    .map((forecast) => {
      const start = Date.parse(forecast.time);
      const inputs = hourlySkyInputs(point, new Date(start), forecast, lightPollution);
      if (inputs === null) {
        return { time: forecast.time, visibilityPercent: null, auroraScore: null };
      }
      const insideOvationWindow = start <= ovationEnd;
      return {
        time: forecast.time,
        visibilityPercent: roundedScore(skyVisibility(inputs) * 100),
        auroraScore: insideOvationWindow
          ? auroraIndex({ ...inputs, probabilityPercent: sampleAuroraProbability(raster, point) })
          : null,
      };
    });
}
