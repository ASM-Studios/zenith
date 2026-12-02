import { Body, SearchAltitude } from 'astronomy-engine';
import type { GeoPoint } from '../weather/geo-point.ts';
import { toObserver } from './astronomy-input.ts';
import { collectRisingAndSetting } from './crossings.ts';
import type { Twilight, TwilightTimes } from './types.ts';

export const TWILIGHT_ALTITUDE: Record<Twilight, number> = {
  civil: -6,
  nautical: -12,
  astronomical: -18,
};

export const twilights = (kind: Twilight, position: GeoPoint, from: Date, to: Date): TwilightTimes => {
  const observer = toObserver(position);
  const altitude = TWILIGHT_ALTITUDE[kind];
  const { rising, setting } = collectRisingAndSetting(
    (direction, start, limitDays) => SearchAltitude(Body.Sun, observer, direction, start, limitDays, altitude),
    from,
    to,
  );
  return { dawns: rising, dusks: setting };
};
