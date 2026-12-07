import type { GeoPoint } from '../weather/geo-point.ts';
import { bodyAltitude } from './altitude.ts';
import { TWILIGHT_ALTITUDE, twilights } from './twilights.ts';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
const DEGREES_PER_HOUR = 15;

export interface ObservingNight {
  from: Date;
  to: Date;
}

const solarNoonToNoon = (longitude: number, instant: Date): ObservingNight => {
  const solarOffset = (longitude / DEGREES_PER_HOUR) * HOUR_MS;
  const sinceSolarNoon = instant.getTime() + solarOffset - 12 * HOUR_MS;
  const from = Math.floor(sinceSolarNoon / DAY_MS) * DAY_MS + 12 * HOUR_MS - solarOffset;
  return { from: new Date(from), to: new Date(from + DAY_MS) };
};

export const observingNight = (position: GeoPoint, instant: Date): ObservingNight | null => {
  const { from, to } = solarNoonToNoon(position.longitude, instant);
  const { dawns, dusks } = twilights('nautical', position, from, to);
  const [dusk] = dusks;
  const dawn = dawns.find((time) => dusk === undefined || time > dusk);
  if (dusk === undefined && dawn === undefined) {
    const solarMidnight = new Date((from.getTime() + to.getTime()) / 2);
    return bodyAltitude('sun', position, solarMidnight) <= TWILIGHT_ALTITUDE.nautical ? { from, to } : null;
  }
  return { from: dusk ?? from, to: dawn ?? to };
};
