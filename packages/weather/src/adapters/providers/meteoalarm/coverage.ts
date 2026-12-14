import { isInBox, widenBox, type Coverage, type GeoPoint } from '@zenith/core';
import { countryBoxes } from '../shared/country-coverage.ts';
import { COUNTRIES, type CountryCode } from './countries.ts';

const BORDER_MARGIN_DEGREES = 0.25;

const countryAreas = COUNTRIES.map((code) => ({
  code,
  boxes: countryBoxes(code).map((box) => widenBox(box, BORDER_MARGIN_DEGREES)),
}));

export const METEOALARM_COVERAGE: Coverage = {
  kind: 'regions',
  regions: countryAreas.flatMap(({ boxes }) => boxes),
};

export function countriesAt(point: GeoPoint): CountryCode[] {
  return countryAreas.filter(({ boxes }) => boxes.some((box) => isInBox(box, point))).map(({ code }) => code);
}
