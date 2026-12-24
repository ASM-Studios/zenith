import type { Kp, KpReading } from '@zenith/core';
import { floorTime, HOUR_MS, roundTo, wave } from '@zenith/weather/demo';

const WINDOW_MS = 3 * HOUR_MS;
const FORECAST_WINDOWS = 24;

export function kpAt(time: number): number {
  const thirds = Math.round(3 * (4.5 + 2.5 * wave(floorTime(time, WINDOW_MS), 37, 0)));
  return roundTo(thirds / 3, 2);
}

const readingAt = (time: number): KpReading => ({ time: new Date(time).toISOString(), kp: kpAt(time) });

export function demoKp(now: Date): Kp {
  const start = floorTime(now.getTime(), WINDOW_MS);
  return {
    current: readingAt(start),
    forecast: Array.from({ length: FORECAST_WINDOWS }, (_, index) => ({
      ...readingAt(start + (index + 1) * WINDOW_MS),
      status: 'predicted',
    })),
  };
}
