import { sql } from 'drizzle-orm';
import { bigint, char, doublePrecision, index, integer, pgTable, text } from 'drizzle-orm/pg-core';

export const city = pgTable(
  'city',
  {
    geonameId: integer('geoname_id').primaryKey(),
    name: text('name').notNull(),
    asciiName: text('ascii_name').notNull(),
    countryCode: char('country_code', { length: 2 }).notNull(),
    admin1: text('admin1'),
    region: text('region'),
    latitude: doublePrecision('latitude').notNull(),
    longitude: doublePrecision('longitude').notNull(),
    population: bigint('population', { mode: 'number' }).notNull(),
    timezone: text('timezone').notNull(),
  },
  (table) => [
    index('city_name_trgm_idx').using('gin', sql`immutable_unaccent(lower(${table.name})) gin_trgm_ops`),
    index('city_ascii_name_trgm_idx').using('gin', sql`lower(${table.asciiName}) gin_trgm_ops`),
    index('city_country_code_idx').on(table.countryCode),
  ],
);
