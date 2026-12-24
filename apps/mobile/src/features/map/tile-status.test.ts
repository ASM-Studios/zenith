import { expect, it } from 'vitest';
import { tileStatus } from './tile-status.ts';

it('waits for every visible tile', () => {
  expect(tileStatus(['a', 'b'], { a: true })).toBe('loading');
});

it('is healthy as soon as one tile of the view loaded', () => {
  expect(tileStatus(['a', 'b'], { a: true, b: false })).toBe('healthy');
});

it('fails when no tile of the view loaded', () => {
  expect(tileStatus(['a', 'b'], { a: false, b: false, old: true })).toBe('failed');
});

it('is healthy when the view needs no tile', () => {
  expect(tileStatus([], {})).toBe('healthy');
});
