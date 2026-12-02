import type { city } from '../../db/schema/index.ts';

export type CityRow = typeof city.$inferInsert;

const columns = {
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
const expectedColumns = 19;

const countryCode = /^[A-Z]{2}$/;

function numberIn(field: string, min: number, max: number) {
  const value = field === '' ? Number.NaN : Number(field);
  return value >= min && value <= max ? value : null;
}

export function parseCityLine(line: string): CityRow | null {
  const fields = line.split('\t');
  if (fields.length !== expectedColumns) return null;

  const geonameId = numberIn(fields[columns.id]!, 1, Number.MAX_SAFE_INTEGER);
  const latitude = numberIn(fields[columns.latitude]!, -90, 90);
  const longitude = numberIn(fields[columns.longitude]!, -180, 180);
  const population = numberIn(fields[columns.population] || '0', 0, Number.MAX_SAFE_INTEGER);
  const name = fields[columns.name]!;
  const timezone = fields[columns.timezone]!;

  if (geonameId === null || latitude === null || longitude === null || population === null) return null;
  if (!name || !timezone || !countryCode.test(fields[columns.country]!)) return null;

  return {
    geonameId,
    name,
    asciiName: fields[columns.asciiName]! || name,
    countryCode: fields[columns.country]!,
    admin1: fields[columns.admin1]! || null,
    latitude,
    longitude,
    population,
    timezone,
  };
}
