import { describe, expect, it } from 'vitest';
import { foldName } from './normalize.ts';

describe('foldName', () => {
  it('strips diacritics and lowers the case', () => {
    expect(foldName('Montréal')).toBe('montreal');
    expect(foldName('MÜNCHEN')).toBe('munchen');
  });

  it('folds the letters unaccent spells out', () => {
    expect(foldName('Straße')).toBe('strasse');
    expect(foldName('Łódź')).toBe('lodz');
    expect(foldName('Tromsø')).toBe('tromso');
    expect(foldName('Æbeltoft')).toBe('aebeltoft');
  });

  it('collapses and trims whitespace', () => {
    expect(foldName('  Saint   Denis ')).toBe('saint denis');
  });
});
