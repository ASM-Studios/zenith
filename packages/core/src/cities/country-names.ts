import {
  countries,
  type Country,
  type CountryCode,
  type CountryLanguage,
  findCountry,
  isCountryCode,
} from './countries.ts';

const fallbackCountry: CountryCode = 'FR';

function languageOf(language: string): CountryLanguage {
  return language.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function countryName(code: CountryCode, language: string): string {
  return findCountry(code)?.names[languageOf(language)] ?? code;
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
  const key = languageOf(language);
  const collator = new Intl.Collator(key);
  return [...countries].sort((first, second) => collator.compare(first.names[key], second.names[key]));
}

export function preferredCountry(stored: string | null, locale: string | undefined): CountryCode {
  return stored !== null && isCountryCode(stored) ? stored : defaultCountry(locale);
}
