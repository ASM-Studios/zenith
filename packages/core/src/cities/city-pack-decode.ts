import { isCountryCode, type CountryCode } from './countries.ts';
import type { LocalCity, PackedCity } from './city-pack.ts';

const tupleLength = 7;
const noRegion = -1;

const isText = (value: unknown): value is string => typeof value === 'string';
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);

const isRegionIndex = (value: unknown, regionCount: number): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= noRegion && value < regionCount;

function isPackedCity(value: unknown, regionCount: number): value is PackedCity {
  if (!Array.isArray(value) || value.length !== tupleLength) return false;
  const [id, name, asciiName, region, latitude, longitude, population] = value as unknown[];
  return (
    isNumber(id) &&
    isText(name) &&
    isText(asciiName) &&
    isRegionIndex(region, regionCount) &&
    isNumber(latitude) &&
    isNumber(longitude) &&
    isNumber(population)
  );
}

function malformed(): never {
  throw new TypeError('the city pack is malformed');
}

function localCity(country: CountryCode, regions: readonly string[], packed: PackedCity): LocalCity {
  const [id, name, asciiName, region, latitude, longitude, population] = packed;
  return {
    id,
    name,
    asciiName: asciiName === '' ? name : asciiName,
    country,
    region: region === noRegion ? null : regions[region]!,
    latitude,
    longitude,
    population,
  };
}

export function decodeCityPack(data: unknown): { country: CountryCode; cities: LocalCity[] } {
  if (typeof data !== 'object' || data === null) return malformed();
  const country: unknown = Reflect.get(data, 'country');
  const regions: unknown = Reflect.get(data, 'regions');
  const cities: unknown = Reflect.get(data, 'cities');
  if (
    !isText(country) ||
    !isCountryCode(country) ||
    !Array.isArray(regions) ||
    !regions.every(isText) ||
    !Array.isArray(cities)
  ) {
    return malformed();
  }
  const decoded = cities.map((entry) => {
    if (!isPackedCity(entry, regions.length)) return malformed();
    return localCity(country, regions, entry);
  });
  return { country, cities: decoded };
}
