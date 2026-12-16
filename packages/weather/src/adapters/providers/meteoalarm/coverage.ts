import { isInBox, widenBox, type Coverage, type GeoPoint } from '@zenith/core';
import { countryBoxes } from '../shared/country-coverage.ts';
import { isCountryCode, OUTLINED_COUNTRIES, type CountryCode } from './countries.ts';
import { ZONE_BOXES, zonesAt } from './zones.ts';

const BORDER_MARGIN_DEGREES = 0.25;

export interface Place {
  point: GeoPoint;
  countries: CountryCode[];
  zones: ReadonlySet<string>;
}

const outlinedAreas = OUTLINED_COUNTRIES.map((code) => ({
  code,
  boxes: countryBoxes(code).map((box) => widenBox(box, BORDER_MARGIN_DEGREES)),
}));

export const METEOALARM_COVERAGE: Coverage = {
  kind: 'regions',
  regions: [...outlinedAreas.flatMap(({ boxes }) => boxes), ...ZONE_BOXES],
};

export function placeOf(point: GeoPoint): Place {
  const zones = zonesAt(point);
  const outlined = outlinedAreas
    .filter(({ boxes }) => boxes.some((box) => isInBox(box, point)))
    .map(({ code }) => code);
  return {
    point,
    countries: [...new Set([...outlined, ...zones.map(({ country }) => country).filter(isCountryCode)])],
    zones: new Set(zones.map(({ code }) => code)),
  };
}
