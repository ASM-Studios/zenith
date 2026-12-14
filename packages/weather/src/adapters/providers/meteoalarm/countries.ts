export const COUNTRIES = ['CH', 'EE', 'GB', 'IL', 'IS', 'LV', 'NL', 'NO', 'SE', 'SI', 'UA'] as const;

export type CountryCode = (typeof COUNTRIES)[number];

export const FEED_OF_COUNTRY: Record<CountryCode, string> = {
  CH: 'switzerland',
  EE: 'estonia',
  GB: 'united-kingdom',
  IL: 'israel',
  IS: 'iceland',
  LV: 'latvia',
  NL: 'netherlands',
  NO: 'norway',
  SE: 'sweden',
  SI: 'slovenia',
  UA: 'ukraine',
};
