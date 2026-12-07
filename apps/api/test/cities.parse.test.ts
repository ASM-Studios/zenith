import { describe, expect, it } from 'vitest';
import { cityLine } from './helpers/cities.ts';
import { parseCityLine } from '../src/modules/cities/cities.parse.ts';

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

  it('keeps a missing region as null and a missing population as zero', () => {
    expect(parseCityLine(cityLine({ admin1: '', population: '' }))).toMatchObject({ admin1: null, population: 0 });
  });

  it('falls back to the name when the ascii name is empty', () => {
    expect(parseCityLine(cityLine({ asciiName: '' }))?.asciiName).toBe('München');
  });

  it.each([
    ['a line with too few columns', 'not\ta\tvalid\tline'],
    ['an empty line', ''],
    ['a non numeric id', cityLine({ id: 'abc' })],
    ['a non numeric latitude', cityLine({ latitude: 'north' })],
    ['an empty name', cityLine({ name: '' })],
    ['a latitude out of range', cityLine({ latitude: '91' })],
    ['a blank longitude', cityLine({ longitude: '' })],
    ['a country code that is not two letters', cityLine({ country: 'DEU' })],
    ['a missing timezone', cityLine({ timezone: '' })],
  ])('rejects %s', (_label, input) => {
    expect(parseCityLine(input)).toBeNull();
  });
});
