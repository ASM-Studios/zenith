import { loadSkyCatalog } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import { i18nFor, resources } from '../../i18n/i18n.ts';
import { constellationName } from './constellation-name.ts';

describe('constellation name', () => {
  test('covers the 88 IAU constellations', () => {
    expect(Object.keys(resources.en.translation.constellations)).toHaveLength(88);
  });

  test('names every catalog constellation in English and French', () => {
    const codes = new Set(loadSkyCatalog().lines.map(({ constellation }) => constellation));
    const missing = (['en', 'fr'] as const).flatMap((language) =>
      [...codes]
        .filter((code) => !i18nFor(language).exists(`constellations.${code}`))
        .map((code) => `${language} ${code}`),
    );
    expect(missing).toEqual([]);
  });

  test('translates the name to the reader language', () => {
    expect(constellationName(i18nFor('en').t, 'UMa')).toBe('Ursa Major');
    expect(constellationName(i18nFor('fr').t, 'UMa')).toBe('Grande Ourse');
  });

  test('falls back to the code for an unknown constellation', () => {
    expect(constellationName(i18nFor('en').t, 'Xyz')).toBe('Xyz');
  });
});
