import {
  dayBounds,
  localDay,
  nextDay,
  timeZoneAt,
  type CurrentConditions,
  type DailyForecast,
  type GeoPoint,
  type HourlyForecast,
} from '@zenith/core';
import { measurementsAt } from './measurements.ts';
import { floorTime, HOUR_MS, roundTo } from './wave.ts';

const QUARTER_HOUR_MS = HOUR_MS / 4;
const FORECAST_HOURS = 48;
const FORECAST_DAYS = 7;

const rainChance = (cloudCover: number): number => roundTo(Math.max(0, cloudCover - 50) * 1.6);

export function currentAt(point: GeoPoint, now: Date): CurrentConditions {
  return measurementsAt(point, floorTime(now.getTime(), QUARTER_HOUR_MS));
}

function hourAt(point: GeoPoint, time: number) {
  const { isDay: _isDay, ...measurements } = measurementsAt(point, time);
  const { cloudCoverPercent } = measurements;
  return {
    ...measurements,
    precipitationProbabilityPercent: rainChance(cloudCoverPercent),
    cloudCoverLowPercent: roundTo(cloudCoverPercent * 0.8),
    cloudCoverMidPercent: roundTo(cloudCoverPercent * 0.5),
    cloudCoverHighPercent: roundTo(cloudCoverPercent * 0.3),
  };
}

export function hourlyFrom(point: GeoPoint, now: Date): HourlyForecast[] {
  const start = floorTime(now.getTime(), HOUR_MS);
  return Array.from({ length: FORECAST_HOURS }, (_, index) => hourAt(point, start + index * HOUR_MS));
}

function dayAt(point: GeoPoint, date: string, timeZone: string): DailyForecast {
  const { from, to } = dayBounds(date, timeZone);
  const length = Math.ceil((to.getTime() - from.getTime()) / HOUR_MS);
  const hours = Array.from({ length }, (_, index) => hourAt(point, from.getTime() + index * HOUR_MS));
  const cloudiest = hours.reduce((worst, hour) => (hour.cloudCoverPercent > worst.cloudCoverPercent ? hour : worst));
  const temperatures = hours.map((hour) => hour.temperatureCelsius);
  const precipitation = hours.reduce((sum, hour) => sum + hour.precipitationMm, 0);
  return {
    date,
    condition: cloudiest.condition,
    temperatureMinCelsius: Math.min(...temperatures),
    temperatureMaxCelsius: Math.max(...temperatures),
    precipitationSumMm: roundTo(precipitation, 1),
    precipitationProbabilityMaxPercent: cloudiest.precipitationProbabilityPercent,
    windSpeedMaxKmh: Math.max(...hours.map((hour) => hour.windSpeedKmh)),
    windGustMaxKmh: Math.max(...hours.map((hour) => hour.windGustKmh)),
    uvIndexMax: Math.max(...hours.map((hour) => hour.uvIndex)),
  };
}

export function dailyFrom(point: GeoPoint, now: Date): DailyForecast[] {
  const timeZone = timeZoneAt(point);
  const days: DailyForecast[] = [];
  let date = localDay(now, timeZone);
  while (days.length < FORECAST_DAYS) {
    days.push(dayAt(point, date, timeZone));
    date = nextDay(date);
  }
  return days;
}
