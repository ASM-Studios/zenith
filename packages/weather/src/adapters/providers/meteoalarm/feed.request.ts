import { FEED_OF_COUNTRY, type CountryCode } from './countries.ts';

const FEEDS_URL = 'https://feeds.meteoalarm.org/api/v1/warnings/feeds-';

export function feedUrl(country: CountryCode): URL {
  return new URL(`${FEEDS_URL}${FEED_OF_COUNTRY[country]}`);
}
