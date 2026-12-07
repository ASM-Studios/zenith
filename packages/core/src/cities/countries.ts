import { countryTable } from './country-table.ts';

export type CountryCode = string;

export type CountryLanguage = 'en' | 'fr';

export interface Country {
  code: CountryCode;
  names: Record<CountryLanguage, string>;
}

function parseEntry(entry: string): Country {
  const [code = '', english = '', french = ''] = entry.split(':');
  return { code, names: { en: english, fr: french } };
}

export const countries: readonly Country[] = countryTable.split('|').map(parseEntry);

const countriesByCode = new Map(countries.map((country) => [country.code, country]));

export function findCountry(code: string): Country | undefined {
  return countriesByCode.get(code);
}

export function isCountryCode(code: string): code is CountryCode {
  return countriesByCode.has(code);
}
