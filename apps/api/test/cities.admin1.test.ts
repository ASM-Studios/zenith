import { describe, expect, it } from 'vitest';
import { admin1Key, parseAdmin1Line } from '../src/modules/cities/cities.admin1.ts';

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
