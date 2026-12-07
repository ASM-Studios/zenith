import type { CountryCode } from './types.ts';

export const minCityQueryLength = 2;

export function isCityQuery(query: string): boolean {
  return query.trim().length >= minCityQueryLength;
}

export function citySearchPath(query: string, country?: CountryCode, limit?: number): string {
  const params = [`q=${encodeURIComponent(query.trim())}`];
  if (country) params.push(`country=${country}`);
  if (limit !== undefined) params.push(`limit=${limit}`);
  return `/api/cities?${params.join('&')}`;
}
