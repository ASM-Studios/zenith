import { describe, expect, it } from 'vitest';
import { trigrams, trigramSimilarity } from './trigram.ts';

const similarity = (left: string, right: string) => trigramSimilarity(trigrams(left), trigrams(right));

describe('trigrams', () => {
  it('pads each word with two leading spaces and one trailing space', () => {
    expect([...trigrams('cat')]).toEqual(['  c', ' ca', 'cat', 'at ']);
  });

  it('splits words on non alphanumeric characters and keeps each trigram once', () => {
    expect([...trigrams('Aa-aa')]).toEqual(['  a', ' aa', 'aa ']);
  });
});

describe('trigramSimilarity', () => {
  it('matches pg_trgm for a misspelling', () => {
    expect(similarity('muenchen', 'munchen')).toBeCloseTo(6 / 11);
  });

  it('is one for equal words and zero for empty text', () => {
    expect(similarity('paris', 'PARIS')).toBe(1);
    expect(similarity('', '--')).toBe(0);
  });
});
