import { bodyAltitude, type GeoPoint, type WeatherCondition, type WeatherMeasurements } from '@zenith/core';
import { roundTo, wave } from './wave.ts';

const YEAR_HOURS = 365.25 * 24;
const NORTHERN_SUMMER_PEAK_HOUR = 200 * 24;
const WARMEST_SOLAR_HOUR = 15;
const RAIN_CLOUD_PERCENT = 85;

type DemoMeasurements = { [Key in keyof WeatherMeasurements]: NonNullable<WeatherMeasurements[Key]> } & {
  isDay: boolean;
};

export const placePhase = ({ latitude, longitude }: GeoPoint): number => latitude + longitude;

function cloudCoverAt(point: GeoPoint, time: number): number {
  const phase = placePhase(point);
  const cloudCover = 45 + 45 * wave(time, 17, phase) + 20 * wave(time, 90, phase);
  return roundTo(Math.min(100, Math.max(0, cloudCover)));
}

function temperatureAt({ latitude, longitude }: GeoPoint, time: number): number {
  const yearly = 28 - 0.33 * Math.abs(latitude);
  const seasonal = 0.16 * latitude * wave(time, YEAR_HOURS, NORTHERN_SUMMER_PEAK_HOUR);
  const daily = 4 * wave(time, 24, WARMEST_SOLAR_HOUR - longitude / 15);
  return roundTo(yearly + seasonal + daily, 1);
}

function conditionOf(cloudCover: number, precipitation: number, temperature: number): WeatherCondition {
  if (precipitation > 0) {
    if (temperature <= 0) {
      return 'snow';
    }
    return precipitation > 1 ? 'rain' : 'drizzle';
  }
  if (cloudCover < 10) {
    return 'clear';
  }
  if (cloudCover < 30) {
    return 'mostly-clear';
  }
  return cloudCover < 70 ? 'partly-cloudy' : 'cloudy';
}

export function measurementsAt(point: GeoPoint, time: number): DemoMeasurements {
  const cloudCover = cloudCoverAt(point, time);
  const temperature = temperatureAt(point, time);
  const precipitation = roundTo(Math.max(0, cloudCover - RAIN_CLOUD_PERCENT) / 10, 1);
  const humidity = roundTo(60 + 0.35 * cloudCover);
  const wind = roundTo(12 + 8 * wave(time, 29, placePhase(point)), 1);
  const sunAltitude = bodyAltitude('sun', point, new Date(time));
  const sunlight = Math.max(0, Math.sin((sunAltitude * Math.PI) / 180));
  return {
    time: new Date(time).toISOString(),
    condition: conditionOf(cloudCover, precipitation, temperature),
    temperatureCelsius: temperature,
    apparentTemperatureCelsius: roundTo(temperature - wind / 8, 1),
    relativeHumidityPercent: humidity,
    dewPointCelsius: roundTo(temperature - (100 - humidity) / 5, 1),
    pressureHpa: roundTo(1025 - 0.2 * cloudCover, 1),
    windSpeedKmh: wind,
    windGustKmh: roundTo(wind * 1.6, 1),
    windDirectionDegrees: roundTo(180 + 170 * wave(time, 60, placePhase(point))),
    precipitationMm: precipitation,
    cloudCoverPercent: cloudCover,
    visibilityMeters: 30_000 - 200 * cloudCover,
    uvIndex: roundTo(9 * sunlight * (1 - cloudCover / 150), 1),
    isDay: sunAltitude > 0,
  };
}
