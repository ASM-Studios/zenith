import type { ConstellationVisibility } from '@zenith/core';
import { describe, expect, test } from 'vitest';
import { selectConstellation } from './constellation-selection.ts';

const orionBestTime = new Date('2026-12-08T01:00:00Z');

const orion: ConstellationVisibility = {
  constellation: 'Ori',
  window: { from: new Date('2026-12-07T21:00:00Z'), to: new Date('2026-12-08T05:00:00Z') },
  bestTime: orionBestTime,
  altitude: 52,
  azimuth: 180,
  direction: 'S',
};

const onMap: ReadonlySet<string> = new Set(['Cyg']);

describe('select constellation', () => {
  test('toggles the highlight of a constellation on the map', () => {
    const on = selectConstellation({ constellation: 'Cyg', highlighted: null, onMap, visibilities: [orion] });
    const off = selectConstellation({ constellation: 'Cyg', highlighted: 'Cyg', onMap, visibilities: [orion] });

    expect(on).toEqual({ highlighted: 'Cyg' });
    expect(off).toEqual({ highlighted: null });
    expect('instant' in on).toBe(false);
    expect('instant' in off).toBe(false);
  });

  test('moves to the best time of a constellation below the horizon', () => {
    const selection = selectConstellation({ constellation: 'Ori', highlighted: null, onMap, visibilities: [orion] });

    expect(selection.instant).toBe(orionBestTime);
  });

  test('highlights the constellation after moving', () => {
    const fromNone = selectConstellation({ constellation: 'Ori', highlighted: null, onMap, visibilities: [orion] });
    const fromOther = selectConstellation({ constellation: 'Ori', highlighted: 'Cyg', onMap, visibilities: [orion] });
    const fromSelf = selectConstellation({ constellation: 'Ori', highlighted: 'Ori', onMap, visibilities: [orion] });

    expect(fromNone.highlighted).toBe('Ori');
    expect(fromOther.highlighted).toBe('Ori');
    expect(fromSelf.highlighted).toBe('Ori');
  });

  test('toggles without moving a constellation the night does not list', () => {
    const on = selectConstellation({ constellation: 'Cru', highlighted: 'Cyg', onMap, visibilities: [orion] });
    const off = selectConstellation({ constellation: 'Cru', highlighted: 'Cru', onMap, visibilities: [orion] });

    expect(on).toEqual({ highlighted: 'Cru' });
    expect(off).toEqual({ highlighted: null });
    expect('instant' in on).toBe(false);
  });
});
