import { describe, expect, test } from 'vitest';
import { hideConstellations, noHiddenConstellations, toggleHiddenConstellation } from './hidden-constellations.ts';

describe('hidden constellations', () => {
  test('hides a shown constellation', () => {
    const hidden = toggleHiddenConstellation(new Set(['Cyg']), 'Ori');

    expect([...hidden].toSorted()).toEqual(['Cyg', 'Ori']);
  });

  test('shows a hidden constellation', () => {
    const hidden = toggleHiddenConstellation(new Set(['Cyg', 'Ori']), 'Ori');

    expect([...hidden]).toEqual(['Cyg']);
  });

  test('leaves the previous set untouched', () => {
    const previous: ReadonlySet<string> = new Set(['Cyg']);

    const added = toggleHiddenConstellation(previous, 'Ori');
    const removed = toggleHiddenConstellation(previous, 'Cyg');

    expect(added).not.toBe(previous);
    expect(removed).not.toBe(previous);
    expect([...previous]).toEqual(['Cyg']);
  });

  test('hides every given constellation once', () => {
    const hidden = hideConstellations(['Ori', 'Cyg', 'Ori']);

    expect(hidden.size).toBe(2);
    expect([...hidden].toSorted()).toEqual(['Cyg', 'Ori']);
  });

  test('starts with no constellation hidden', () => {
    expect(noHiddenConstellations.size).toBe(0);
  });
});
