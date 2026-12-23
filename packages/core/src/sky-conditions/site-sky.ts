import { bodyAltitude } from '../ephemeris/altitude.ts';
import type { LightPollutionGrid } from '../light-pollution/grid-format.ts';
import { allSkyLightPollutionRatio } from '../light-pollution/ratio-lookup.ts';
import type { GeoPoint } from '../weather/geo-point.ts';

export interface SiteSky {
  sunAltitude: number;
  moonAltitude: number;
  lightPollutionRatio: number;
}

export function siteSky(point: GeoPoint, date: Date, lightPollution: LightPollutionGrid): SiteSky {
  return {
    sunAltitude: bodyAltitude('sun', point, date),
    moonAltitude: bodyAltitude('moon', point, date),
    lightPollutionRatio: allSkyLightPollutionRatio(lightPollution, point) ?? 0,
  };
}
