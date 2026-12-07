import type { CountryCode } from './countries.ts';

export type PackCity = {
  id: number;
  name: string;
  asciiName: string;
  region: string | null;
  latitude: number;
  longitude: number;
  population: number;
};

export type LocalCity = PackCity & { country: CountryCode };

export type PackedCity = [
  id: number,
  name: string,
  asciiName: string,
  region: number,
  latitude: number,
  longitude: number,
  population: number,
];

export type CityPack = { country: CountryCode; regions: string[]; cities: PackedCity[] };

const noRegion = -1;
const coordinateScale = 1e4;

const rounded = (degrees: number) => Math.round(degrees * coordinateScale) / coordinateScale;

export function encodeCityPack(country: CountryCode, cities: readonly PackCity[]): CityPack {
  const regions: string[] = [];
  const regionIndex = new Map<string, number>();

  function regionOf(region: string | null): number {
    if (region === null) return noRegion;
    const known = regionIndex.get(region);
    if (known !== undefined) return known;
    regionIndex.set(region, regions.length);
    regions.push(region);
    return regions.length - 1;
  }

  const packed = cities.map((city): PackedCity => [
    city.id,
    city.name,
    city.asciiName === city.name ? '' : city.asciiName,
    regionOf(city.region),
    rounded(city.latitude),
    rounded(city.longitude),
    city.population,
  ]);
  return { country, regions, cities: packed };
}
