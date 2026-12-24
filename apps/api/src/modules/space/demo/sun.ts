import type { SolarFlare, SolarWind } from '@zenith/core';
import { floorTime, HOUR_MS, roundTo, wave } from '@zenith/weather/demo';

const MINUTE_MS = 60_000;
const FLARE_EVERY_MS = 20 * HOUR_MS;
const FLARE_COUNT = 8;
const PEAK_AFTER_MS = 12 * MINUTE_MS;
const END_AFTER_MS = 24 * MINUTE_MS;
const CLASS_LETTERS = 'CMCBMCX';

export function demoSolarWind(now: Date): SolarWind {
  const time = floorTime(now.getTime(), MINUTE_MS);
  return {
    time: new Date(time).toISOString(),
    speedKmPerSecond: roundTo(500 + 90 * wave(time, 37, 0)),
    densityPerCubicCentimeter: roundTo(6 + 2 * wave(time, 11, 0), 1),
    bzNanotesla: roundTo(-3 - 5 * wave(time, 37, 0), 1),
  };
}

export function demoFlares(now: Date): SolarFlare[] {
  const latest = Math.floor((now.getTime() - END_AFTER_MS) / FLARE_EVERY_MS);
  return Array.from({ length: FLARE_COUNT }, (_, index) => {
    const slot = latest - FLARE_COUNT + 1 + index;
    const begin = slot * FLARE_EVERY_MS;
    return {
      beginTime: new Date(begin).toISOString(),
      peakTime: new Date(begin + PEAK_AFTER_MS).toISOString(),
      endTime: new Date(begin + END_AFTER_MS).toISOString(),
      classification: `${CLASS_LETTERS.charAt(slot % CLASS_LETTERS.length)}${1 + (slot % 9)}.${slot % 10}`,
    };
  });
}
