import { describe, expect, it } from 'vitest';
import { parseCapPolygon } from './polygon.parse.ts';

describe('parseCapPolygon', () => {
  it('reads CAP latitude,longitude pairs as longitude, latitude points', () => {
    expect(parseCapPolygon(' 59.0,17.5 59.0,18.8  59.8,-18.8 59.0,+17.5 ')).toEqual([
      [17.5, 59],
      [18.8, 59],
      [-18.8, 59.8],
      [17.5, 59],
    ]);
  });

  it.each([
    ['too few points', '59.0,17.5 59.0,18.8'],
    ['a point that is not a number', '59.0,17.5 59.0,east 59.8,18.8'],
    ['a point with a third value', '59.0,17.5,0 59.0,18.8 59.8,18.8'],
    ['a point with one value', '59.0 59.0,18.8 59.8,18.8'],
    ['a point cut after its comma', '59.0, 59.0,18.8 59.8,18.8'],
  ])('refuses a polygon with %s', (_case, polygon) => {
    expect(parseCapPolygon(polygon)).toBeNull();
  });
});
