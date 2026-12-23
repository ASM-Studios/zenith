import { describe, expect, it } from 'vitest';
import { iconShapes } from './icon-shapes.ts';

const weatherShapes = Object.entries(iconShapes).filter(([name]) => name !== 'map-pin');

describe('icon shapes', () => {
  it('draws every icon with at least one path', () => {
    const empty = Object.entries(iconShapes).filter(([, shape]) => shape.paths.length === 0);
    expect(empty).toEqual([]);
  });

  it('gives each weather icon a hex color', () => {
    const invalid = weatherShapes.filter(([, shape]) => !/^#[0-9a-f]{6}$/.test(shape.color ?? ''));
    expect(invalid).toEqual([]);
  });

  it('leaves the color of the pin to the theme', () => {
    expect(iconShapes['map-pin'].color).toBeNull();
  });

  it('keeps the grid to the two sizes of the design', () => {
    const odd = Object.entries(iconShapes).filter(([, shape]) => shape.grid !== 20 && shape.grid !== 24);
    expect(odd).toEqual([]);
  });
});
