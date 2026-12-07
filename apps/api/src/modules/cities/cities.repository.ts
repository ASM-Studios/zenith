import { and, asc, desc, eq, or, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { city } from '../../db/schema/index.ts';

const nameKey = sql`immutable_unaccent(lower(${city.name}))`;
const asciiKey = sql`lower(${city.asciiName})`;

const escapeLike = (text: string) => text.replace(/[\\%_]/g, '\\$&');

export function searchCities(query: string, limit: number, country?: string) {
  const key = sql`immutable_unaccent(lower(${query}))`;
  const prefix = sql`immutable_unaccent(lower(${escapeLike(query)}::text)) || '%'`;
  const similarity = sql<number>`greatest(similarity(${nameKey}, ${key}), similarity(${asciiKey}, ${key}))`;

  return db
    .select({
      id: city.geonameId,
      name: city.name,
      country: city.countryCode,
      region: city.region,
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone,
    })
    .from(city)
    .where(
      and(
        or(sql`${nameKey} % ${key}`, sql`${asciiKey} % ${key}`, sql`${nameKey} LIKE ${prefix}`),
        country ? eq(city.countryCode, country) : undefined,
      ),
    )
    .orderBy(desc(similarity), desc(city.population), asc(city.geonameId))
    .limit(limit);
}

export function citiesOfCountry(country: string) {
  return db
    .select({
      id: city.geonameId,
      name: city.name,
      asciiName: city.asciiName,
      region: city.region,
      latitude: city.latitude,
      longitude: city.longitude,
      population: city.population,
    })
    .from(city)
    .where(eq(city.countryCode, country))
    .orderBy(desc(city.population), asc(city.geonameId));
}
