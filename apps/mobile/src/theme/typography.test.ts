import { describe, expect, it } from 'vitest';
import { fontFamily, textStyle } from './typography.ts';

describe('typography', () => {
  it('uses one Inter Tight family per weight', () => {
    expect([fontFamily(300), fontFamily(400), fontFamily(500), fontFamily(600)]).toEqual([
      'InterTight_300Light',
      'InterTight_400Regular',
      'InterTight_500Medium',
      'InterTight_600SemiBold',
    ]);
  });

  it('pairs the size with the family of the weight and no fontWeight', () => {
    expect(textStyle(15, 500)).toEqual({ fontFamily: 'InterTight_500Medium', fontSize: 15 });
  });
});
