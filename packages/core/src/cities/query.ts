import type { CountryCode } from './countries.ts';

export const minCityQueryLength = 2;

export function isCityQuery(query: string): boolean {
  return query.trim().length >= minCityQueryLength;
}

export function citySearchPath(query: string, country?: CountryCode): string {
  const params = [`q=${encodeURIComponent(query.trim())}`];
  if (country) params.push(`country=${encodeURIComponent(country)}`);
  return `/api/cities?${params.join('&')}`;
}

export function cityPackPath(country: CountryCode): string {
  return `/api/cities/pack/${encodeURIComponent(country)}`;
}
