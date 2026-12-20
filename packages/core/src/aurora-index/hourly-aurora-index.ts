import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import type { AuroraRaster } from '../space-weather/aurora-raster.ts';
import { sampleAuroraProbability } from '../space-weather/aurora-sample.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import { auroraIndex } from './aurora-index.ts';
import { hourlySkyInputs } from './hourly-sky-inputs.ts';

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
  const inputs = hourlySkyInputs(point, date, forecast, lightPollution);
  if (inputs === null) {
    return null;
  }
  return auroraIndex({ ...inputs, probabilityPercent: sampleAuroraProbability(raster, point) });
}
