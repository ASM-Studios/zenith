import type { SkyMapLine } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { figureAt } from './figure-at.ts';

const horizontal = (constellation: string, y: number): SkyMapLine => ({
  constellation,
  from: { x: -0.5, y },
  to: { x: 0.5, y },
});

const figures = new Map([
  ['Ori', [horizontal('Ori', 0)]],
  ['Cyg', [horizontal('Cyg', 0.1)]],
]);
const none: ReadonlySet<string> = new Set();

describe('figureAt', () => {
  it('picks the nearest figure when two are within reach', () => {
    expect(figureAt({ point: { x: 200, y: 203 }, mapWidth: 400 }, figures, none)).toBe('Ori');
    expect(figureAt({ point: { x: 200, y: 215 }, mapWidth: 400 }, figures, none)).toBe('Cyg');
  });

  it('scales the touch to the drawn size of the map', () => {
    expect(figureAt({ point: { x: 100, y: 108 }, mapWidth: 200 }, figures, none)).toBe('Cyg');
  });

  it('ignores a hidden figure', () => {
    expect(figureAt({ point: { x: 200, y: 200 }, mapWidth: 400 }, figures, new Set(['Ori']))).toBe('Cyg');
  });

  it('finds nothing away from every figure or past the end of a segment', () => {
    expect(figureAt({ point: { x: 200, y: 100 }, mapWidth: 400 }, figures, none)).toBeNull();
    expect(figureAt({ point: { x: 330, y: 200 }, mapWidth: 400 }, figures, none)).toBeNull();
  });

  it('measures a segment with no length as a point', () => {
    const dot = new Map([['Ori', [{ constellation: 'Ori', from: { x: 0, y: 0 }, to: { x: 0, y: 0 } }]]]);

    expect(figureAt({ point: { x: 205, y: 200 }, mapWidth: 400 }, dot, none)).toBe('Ori');
  });

  it('finds nothing before the map is laid out', () => {
    expect(figureAt({ point: { x: 0, y: 0 }, mapWidth: 0 }, figures, none)).toBeNull();
  });
});
