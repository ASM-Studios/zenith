import type { CurrentConditions } from '@zenith/core';
import { formatDecimal } from '../space/space-format.ts';
import { conditionLabel, formatDegrees, formatTemperature } from './weather-format.ts';

export function currentHeadline(data: CurrentConditions): { degrees: string; condition: string } {
  return { degrees: formatDegrees(data.temperatureCelsius), condition: conditionLabel(data.condition) };
}

export function currentRows(data: CurrentConditions): string[] {
  const rows: (string | null)[] = [
    data.apparentTemperatureCelsius === null
      ? null
      : `Feels like ${formatTemperature(data.apparentTemperatureCelsius)}`,
    data.relativeHumidityPercent === null ? null : `Humidity ${formatDecimal(data.relativeHumidityPercent, 0)} %`,
    data.windSpeedKmh === null ? null : `Wind ${formatDecimal(data.windSpeedKmh, 0)} km/h`,
    data.pressureHpa === null ? null : `Pressure ${formatDecimal(data.pressureHpa, 0)} hPa`,
    data.precipitationMm === null ? null : `Precipitation ${formatDecimal(data.precipitationMm)} mm`,
    data.cloudCoverPercent === null ? null : `Cloud cover ${formatDecimal(data.cloudCoverPercent, 0)} %`,
    data.uvIndex === null ? null : `UV index ${formatDecimal(data.uvIndex)}`,
  ];
  return rows.filter((row) => row !== null);
}
