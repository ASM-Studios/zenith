export const FEED_OF_COUNTRY = {
  AT: 'austria',
  BA: 'bosnia-herzegovina',
  BE: 'belgium',
  BG: 'bulgaria',
  CH: 'switzerland',
  CY: 'cyprus',
  CZ: 'czechia',
  DE: 'germany',
  DK: 'denmark',
  EE: 'estonia',
  ES: 'spain',
  FI: 'finland',
  FR: 'france',
  GB: 'united-kingdom',
  GR: 'greece',
  HR: 'croatia',
  HU: 'hungary',
  IE: 'ireland',
  IL: 'israel',
  IS: 'iceland',
  IT: 'italy',
  LT: 'lithuania',
  LV: 'latvia',
  MD: 'moldova',
  ME: 'montenegro',
  MK: 'republic-of-north-macedonia',
  MT: 'malta',
  NL: 'netherlands',
  NO: 'norway',
  PL: 'poland',
  PT: 'portugal',
  RO: 'romania',
  RS: 'serbia',
  SE: 'sweden',
  SI: 'slovenia',
  SK: 'slovakia',
  UA: 'ukraine',
} as const satisfies Record<string, string>;

export type CountryCode = keyof typeof FEED_OF_COUNTRY;

export const OUTLINED_COUNTRIES: CountryCode[] = ['CH', 'EE', 'GB', 'IL', 'IS', 'LV', 'NL', 'NO', 'SE', 'SI', 'UA'];

export function isCountryCode(code: string): code is CountryCode {
  return Object.hasOwn(FEED_OF_COUNTRY, code);
}
