import type { AuroraGrid, AuroraGridPoint, HemisphericPower } from '@zenith/core';
import { floorTime, roundTo, wave } from '@zenith/weather/demo';
import { kpAt } from './kp.ts';

const MINUTE_MS = 60_000;
const OBSERVED_EVERY_MS = 5 * MINUTE_MS;
const LEAD_MS = 45 * MINUTE_MS;
const GEOMAGNETIC_POLE = { latitude: 80.7, longitude: -72.7 };
const OVAL_WIDTH_DEGREES = 4;
const BRIGHTEST_SOLAR_HOUR = 23;

const radians = (degrees: number): number => (degrees * Math.PI) / 180;

function geomagneticLatitude(latitude: number, longitude: number): number {
  const lat = radians(latitude);
  const pole = radians(GEOMAGNETIC_POLE.latitude);
  const sine =
    Math.sin(lat) * Math.sin(pole) +
    Math.cos(lat) * Math.cos(pole) * Math.cos(radians(longitude - GEOMAGNETIC_POLE.longitude));
  return (Math.asin(Math.min(1, Math.max(-1, sine))) * 180) / Math.PI;
}

function auroraPoint(latitude: number, longitude: number, time: number): AuroraGridPoint {
  const kp = kpAt(time);
  const ovalLatitude = 72 - 1.5 * kp;
  const distance = (Math.abs(geomagneticLatitude(latitude, longitude)) - ovalLatitude) / OVAL_WIDTH_DEGREES;
  const night = 0.6 + 0.4 * wave(time, 24, BRIGHTEST_SOLAR_HOUR - longitude / 15);
  return { latitude, longitude, probabilityPercent: roundTo((15 + 10 * kp) * night * Math.exp(-(distance ** 2))) };
}

function nowcastTimes(now: Date) {
  const observed = floorTime(now.getTime(), OBSERVED_EVERY_MS);
  return {
    observed,
    observationTime: new Date(observed).toISOString(),
    forecastTime: new Date(observed + LEAD_MS).toISOString(),
  };
}

export function demoAuroraGrid(now: Date): AuroraGrid {
  const { observed, ...times } = nowcastTimes(now);
  const points = Array.from({ length: 181 * 360 }, (_, index) =>
    auroraPoint(Math.floor(index / 360) - 90, (index % 360) - 179, observed),
  );
  return { ...times, points };
}

export function demoHemisphericPower(now: Date): HemisphericPower {
  const { observed, ...times } = nowcastTimes(now);
  const kp = kpAt(observed);
  return { ...times, northGigawatts: roundTo(8 + 11 * kp), southGigawatts: roundTo(7 + 10 * kp) };
}
