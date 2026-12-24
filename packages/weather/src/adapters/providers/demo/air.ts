import type { AirQuality, GeoPoint, Pollen } from '@zenith/core';
import { placePhase } from './measurements.ts';
import { floorTime, HOUR_MS, roundTo, wave } from './wave.ts';

function hourlyLevel(point: GeoPoint, now: Date) {
  const time = floorTime(now.getTime(), HOUR_MS);
  const level = 1 + 0.5 * wave(time, 24, placePhase(point));
  return { time: new Date(time).toISOString(), scaled: (value: number) => roundTo(value * level, 1) };
}

export function airQualityAt(point: GeoPoint, now: Date): AirQuality {
  const { time, scaled } = hourlyLevel(point, now);
  return {
    time,
    index: { scale: 'european', value: roundTo(scaled(28)) },
    concentrationsMicrogramsPerCubicMeter: {
      pm25: scaled(8),
      pm10: scaled(14),
      ozone: scaled(60),
      nitrogenDioxide: scaled(16),
      sulphurDioxide: scaled(2),
      carbonMonoxide: scaled(200),
    },
  };
}

export function pollenAt(point: GeoPoint, now: Date): Pollen {
  const { time, scaled } = hourlyLevel(point, now);
  return {
    time,
    grainsPerCubicMeter: {
      alder: scaled(3),
      birch: scaled(12),
      grass: scaled(20),
      mugwort: scaled(2),
      olive: scaled(1),
      ragweed: scaled(1),
    },
  };
}
