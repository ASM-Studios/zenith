import { moonIllumination } from '../ephemeris/moon-illumination.ts';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { siteSky } from '../sky-conditions/site-sky.ts';
import type { GeoPoint } from '../weather/geo-point.ts';
import type { HourlyForecast } from '../weather/hourly-forecast.ts';
import { forecastCloudOpacity } from './forecast-cloud-opacity.ts';
import { nightSkyIndex } from './night-sky-index.ts';

export interface NightSkyHour {
  time: string;
  nightSkyScore: number | null;
}

export function hourlyNightSkyIndex(
  point: GeoPoint,
  hourly: readonly HourlyForecast[],
  lightPollution: LightPollutionGrid,
): NightSkyHour[] {
  return hourly.map((forecast) => {
    const cloudOpacity = forecastCloudOpacity(forecast);
    if (cloudOpacity === null) {
      return { time: forecast.time, nightSkyScore: null };
    }
    const date = new Date(forecast.time);
    return {
      time: forecast.time,
      nightSkyScore: nightSkyIndex({
        ...siteSky(point, date, lightPollution),
        cloudOpacity,
        moonPhaseAngle: moonIllumination(date).phaseAngle,
      }),
    };
  });
}
