import { countryTable } from './country-table.ts';
import type { CountryCode } from './types.ts';

export type CountryLanguage = 'en' | 'fr';

export interface Country {
  code: CountryCode;
  names: Record<CountryLanguage, string>;
}

const fallbackCountry: CountryCode = 'FR';

function parseEntry(entry: string): Country {
  const [code = '', english = '', french = ''] = entry.split(':');
  return { code, names: { en: english, fr: french } };
}

export const countries: readonly Country[] = countryTable.split('|').map(parseEntry);

const countriesByCode = new Map(countries.map((country) => [country.code, country]));

function languageOf(language: string): CountryLanguage {
  return language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function isCountryCode(code: string): code is CountryCode {
  return countriesByCode.has(code);
}

export function countryName(code: CountryCode, language: string): string {
  return countriesByCode.get(code)?.names[languageOf(language)] ?? code;
}

export function defaultCountry(locale: string | undefined): CountryCode {
  const region = (locale ?? '')
    .split(/[-_]/)
    .slice(1)
    .find((subtag) => /^[A-Za-z]{2}$/.test(subtag))
    ?.toUpperCase();
  return region !== undefined && isCountryCode(region) ? region : fallbackCountry;
}

export function sortedCountries(language: string): Country[] {
  return countries.toSorted((first, second) =>
    countryName(first.code, language).localeCompare(countryName(second.code, language), languageOf(language)),
  );
}
