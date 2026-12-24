import { describe, expect, it } from 'vitest';
import { constellationName } from './sky-text.ts';

describe('constellationName', () => {
  it('names a constellation from its code', () => {
    expect(constellationName('UMa')).toBe('Ursa Major');
  });

  it('falls back to the code of an unknown constellation', () => {
    expect(constellationName('Xyz')).toBe('Xyz');
  });
});
