import { describe, expect, it } from 'vitest';
import { trigrams } from './trigram.ts';

describe('trigrams', () => {
  it('pads each word with two leading spaces and one trailing space', () => {
    expect([...trigrams('cat')]).toEqual(['  c', ' ca', 'cat', 'at ']);
  });

  it('splits words on non alphanumeric characters and keeps each trigram once', () => {
    expect([...trigrams('Aa-aa')]).toEqual(['  a', ' aa', 'aa ']);
  });
});
