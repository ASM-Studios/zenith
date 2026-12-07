export interface GeonamesCity {
  geonameId: number;
  name: string;
  asciiName: string;
  countryCode: string;
  admin1: string | null;
  latitude: number;
  longitude: number;
  population: number;
  timezone: string;
}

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
const expectedCityColumns = 19;
const expectedAdmin1Columns = 4;

const countryCodePattern = /^[A-Z]{2}$/;
const admin1CodePattern = /^[A-Z]{2}\.[^.]+$/;

function numberIn(field: string, min: number, max: number): number | null {
  const value = field === '' ? Number.NaN : Number(field);
  return value >= min && value <= max ? value : null;
}

export function parseCityLine(line: string): GeonamesCity | null {
  const fields = line.split('\t');
  if (fields.length !== expectedCityColumns) return null;

  const geonameId = numberIn(fields[columns.id]!, 1, Number.MAX_SAFE_INTEGER);
  const latitude = numberIn(fields[columns.latitude]!, -90, 90);
  const longitude = numberIn(fields[columns.longitude]!, -180, 180);
  const population = numberIn(fields[columns.population] || '0', 0, Number.MAX_SAFE_INTEGER);
  const name = fields[columns.name]!;
  const timezone = fields[columns.timezone]!;
  const countryCode = fields[columns.country]!;

  if (geonameId === null || latitude === null || longitude === null || population === null) return null;
  if (!name || !timezone || !countryCodePattern.test(countryCode)) return null;

  return {
    geonameId,
    name,
    asciiName: fields[columns.asciiName]! || name,
    countryCode,
    admin1: fields[columns.admin1]! || null,
    latitude,
    longitude,
    population,
    timezone,
  };
}

export function admin1Key(country: string, admin1: string): string {
  return `${country}.${admin1}`;
}

export function parseAdmin1Line(line: string): { key: string; name: string } | null {
  const fields = line.split('\t');
  if (fields.length !== expectedAdmin1Columns) return null;
  const key = fields[0]!;
  const name = fields[1]!;
  if (!name || !admin1CodePattern.test(key)) return null;
  return { key, name };
}
