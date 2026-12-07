import { describe, expect, it } from 'vitest';
import { admin1Key, parseAdmin1Line, parseCityLine } from './geonames.ts';

interface CityFields {
  id: string;
  name: string;
  asciiName: string;
  latitude: string;
  longitude: string;
  country: string;
  admin1: string;
  population: string;
  timezone: string;
}

const munich: CityFields = {
  id: '2867714',
  name: 'München',
  asciiName: 'Munich',
  latitude: '48.13743',
  longitude: '11.57549',
  country: 'DE',
  admin1: '02',
  population: '1260391',
  timezone: 'Europe/Berlin',
};

function cityLine(overrides: Partial<CityFields> = {}): string {
  const fields = { ...munich, ...overrides };
  const columns = Array.from({ length: 19 }, () => '');
  columns[0] = fields.id;
  columns[1] = fields.name;
  columns[2] = fields.asciiName;
  columns[4] = fields.latitude;
  columns[5] = fields.longitude;
  columns[8] = fields.country;
  columns[10] = fields.admin1;
  columns[14] = fields.population;
  columns[17] = fields.timezone;
  return columns.join('\t');
}

describe('parseCityLine', () => {
  it('reads the columns of a cities500 line', () => {
    expect(parseCityLine(cityLine())).toEqual({
      geonameId: 2867714,
      name: 'München',
      asciiName: 'Munich',
      countryCode: 'DE',
      admin1: '02',
      latitude: 48.13743,
      longitude: 11.57549,
      population: 1260391,
      timezone: 'Europe/Berlin',
    });
  });

  it('defaults an empty population to zero', () => {
    expect(parseCityLine(cityLine({ population: '' }))?.population).toBe(0);
  });

  it('gives null for an empty admin1 code', () => {
    expect(parseCityLine(cityLine({ admin1: '' }))?.admin1).toBeNull();
  });

  it('falls back to the name when the ascii name is empty', () => {
    expect(parseCityLine(cityLine({ asciiName: '' }))?.asciiName).toBe('München');
  });

  it.each([
    ['a line with too few columns', 'not\ta\tvalid\tline'],
    ['an empty line', ''],
    ['a non numeric id', cityLine({ id: 'abc' })],
    ['a non numeric latitude', cityLine({ latitude: 'north' })],
    ['a latitude out of range', cityLine({ latitude: '91' })],
    ['a blank longitude', cityLine({ longitude: '' })],
    ['a longitude out of range', cityLine({ longitude: '181' })],
    ['a negative population', cityLine({ population: '-1' })],
    ['an empty name', cityLine({ name: '' })],
    ['a missing timezone', cityLine({ timezone: '' })],
    ['a country code that is not two letters', cityLine({ country: 'DEU' })],
    ['a lowercase country code', cityLine({ country: 'de' })],
  ])('rejects %s', (_label, input) => {
    expect(parseCityLine(input)).toBeNull();
  });
});

describe('admin1Key', () => {
  it('joins the country and the admin1 code with a dot', () => {
    expect(admin1Key('FR', '11')).toBe('FR.11');
  });
});

describe('parseAdmin1Line', () => {
  it('reads the key and the accented name of an admin1 line', () => {
    expect(parseAdmin1Line('FR.11\tÎle-de-France\tIle-de-France\t3012874')).toEqual({
      key: 'FR.11',
      name: 'Île-de-France',
    });
  });

  it.each([
    ['a line without four columns', 'FR.11\tÎle-de-France'],
    ['an empty name', 'FR.11\t\tIle-de-France\t3012874'],
    ['a code without a country prefix', '11\tÎle-de-France\tIle-de-France\t3012874'],
    ['a code with a lowercase country', 'fr.11\tÎle-de-France\tIle-de-France\t3012874'],
    ['a code with an empty admin1', 'FR.\tÎle-de-France\tIle-de-France\t3012874'],
    ['a code with a second dot', 'FR.1.1\tÎle-de-France\tIle-de-France\t3012874'],
  ])('rejects %s', (_label, input) => {
    expect(parseAdmin1Line(input)).toBeNull();
  });
});
