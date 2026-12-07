import { describe, expect, it } from 'vitest';
import { distanceToRingsKm, ringsBoundingBox, ringsContain, type Ring } from './rings.ts';

const square: Ring = [
  [0, 0],
  [2, 0],
  [2, 2],
  [0, 2],
];
const hole: Ring = [
  [0.5, 0.5],
  [1.5, 0.5],
  [1.5, 1.5],
  [0.5, 1.5],
];
const island: Ring = [
  [5, 5],
  [6, 5],
  [6, 6],
];

describe('ringsContain', () => {
  it('finds a point inside a ring', () => {
    expect(ringsContain([square], { latitude: 0.2, longitude: 1.8 })).toBe(true);
  });

  it('leaves out a point outside every ring', () => {
    expect(ringsContain([square], { latitude: 3, longitude: 1 })).toBe(false);
    expect(ringsContain([square], { latitude: 1, longitude: -0.1 })).toBe(false);
  });

  it('leaves out a point inside a hole', () => {
    expect(ringsContain([square, hole], { latitude: 1, longitude: 1 })).toBe(false);
    expect(ringsContain([square, hole], { latitude: 0.25, longitude: 1 })).toBe(true);
  });

  it('finds a point in any polygon of a multipolygon', () => {
    expect(ringsContain([square, island], { latitude: 5.2, longitude: 5.8 })).toBe(true);
  });

  it('holds nothing when there is no ring', () => {
    expect(ringsContain([], { latitude: 1, longitude: 1 })).toBe(false);
  });
});

describe('distanceToRingsKm', () => {
  it('measures the distance to the nearest edge', () => {
    expect(distanceToRingsKm([square], { latitude: 1, longitude: -0.1 })).toBeCloseTo(11.12, 1);
    expect(distanceToRingsKm([square, island], { latitude: 5.5, longitude: 6.1 })).toBeCloseTo(11.07, 1);
  });

  it('measures to a corner when no edge is perpendicular', () => {
    expect(distanceToRingsKm([square], { latitude: -0.1, longitude: -0.1 })).toBeCloseTo(15.72, 1);
  });

  it('shrinks longitude degrees away from the equator', () => {
    const north: Ring = [
      [0, 60],
      [1, 60],
      [1, 61],
      [0, 61],
    ];
    expect(distanceToRingsKm([north], { latitude: 60.5, longitude: -0.1 })).toBeCloseTo(5.48, 1);
  });

  it('finds no edge in an empty ring', () => {
    expect(distanceToRingsKm([[]], { latitude: 0, longitude: 0 })).toBe(Number.POSITIVE_INFINITY);
    expect(ringsContain([[]], { latitude: 0, longitude: 0 })).toBe(false);
  });

  it('measures to a ring that is a single point', () => {
    expect(distanceToRingsKm([[[0, 0]]], { latitude: 0.1, longitude: 0 })).toBeCloseTo(11.12, 1);
  });
});

describe('ringsBoundingBox', () => {
  it('spans every point of every ring', () => {
    expect(ringsBoundingBox([square, island])).toEqual({ south: 0, west: 0, north: 6, east: 6 });
  });
});
