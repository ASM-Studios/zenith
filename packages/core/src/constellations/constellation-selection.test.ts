import { describe, expect, test } from 'vitest';
import { selectConstellation } from './constellation-selection.ts';
import { orionVisibility } from '../testing/constellation-visibility-fixture.ts';

const onMap: ReadonlySet<string> = new Set(['Cyg']);

describe('select constellation', () => {
  test('toggles the highlight of a constellation on the map', () => {
    const on = selectConstellation({ constellation: 'Cyg', highlighted: null, onMap, visibilities: [orionVisibility] });
    const off = selectConstellation({
      constellation: 'Cyg',
      highlighted: 'Cyg',
      onMap,
      visibilities: [orionVisibility],
    });

    expect(on).toEqual({ highlighted: 'Cyg' });
    expect(off).toEqual({ highlighted: null });
    expect('instant' in on).toBe(false);
    expect('instant' in off).toBe(false);
  });

  test('moves to the best time of a constellation below the horizon', () => {
    const selection = selectConstellation({
      constellation: 'Ori',
      highlighted: null,
      onMap,
      visibilities: [orionVisibility],
    });

    expect(selection.instant).toBe(orionVisibility.bestTime);
  });

  test('highlights the constellation after moving', () => {
    const fromNone = selectConstellation({
      constellation: 'Ori',
      highlighted: null,
      onMap,
      visibilities: [orionVisibility],
    });
    const fromOther = selectConstellation({
      constellation: 'Ori',
      highlighted: 'Cyg',
      onMap,
      visibilities: [orionVisibility],
    });
    const fromSelf = selectConstellation({
      constellation: 'Ori',
      highlighted: 'Ori',
      onMap,
      visibilities: [orionVisibility],
    });

    expect(fromNone.highlighted).toBe('Ori');
    expect(fromOther.highlighted).toBe('Ori');
    expect(fromSelf.highlighted).toBe('Ori');
  });

  test('toggles without moving a constellation the night does not list', () => {
    const on = selectConstellation({
      constellation: 'Cru',
      highlighted: 'Cyg',
      onMap,
      visibilities: [orionVisibility],
    });
    const off = selectConstellation({
      constellation: 'Cru',
      highlighted: 'Cru',
      onMap,
      visibilities: [orionVisibility],
    });

    expect(on).toEqual({ highlighted: 'Cru' });
    expect(off).toEqual({ highlighted: null });
    expect('instant' in on).toBe(false);
  });
});
