import { sql } from 'drizzle-orm';
import { db } from '../../src/db/index.ts';

export const citiesFixture = new URL('../fixtures/geonames/cities-sample.txt', import.meta.url).pathname;

export const admin1Fixture = new URL('../fixtures/geonames/admin1-sample.txt', import.meta.url).pathname;

export const resetCities = () => db.execute(sql`TRUNCATE "city"`);

const columnIndex = {
  id: 0,
  name: 1,
  asciiName: 2,
  latitude: 4,
  longitude: 5,
  country: 8,
  admin1: 10,
  population: 14,
  timezone: 17,
};

export function cityLine(overrides: Partial<Record<keyof typeof columnIndex, string>> = {}) {
  const fields = Array.from({ length: 19 }, () => '');
  const values: Record<string, string> = {
    id: '2867714',
    name: 'München',
    asciiName: 'Munich',
    latitude: '48.13743',
    longitude: '11.57549',
    country: 'DE',
    admin1: '02',
    population: '1260391',
    timezone: 'Europe/Berlin',
    ...overrides,
  };
  Object.entries(columnIndex).forEach(([column, index]) => (fields[index] = values[column] ?? ''));
  return fields.join('\t');
}
