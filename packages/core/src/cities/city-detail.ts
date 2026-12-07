import type { City } from './city.ts';
import { countryName } from './country-names.ts';

export function cityDetail(city: City, language: string): string {
  return [city.region, countryName(city.country, language)].filter(Boolean).join(', ');
}
