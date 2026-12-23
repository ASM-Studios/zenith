import { skyMapFixture, skyMapWithoutMoon } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { mapFacts, mapLabel } from './map-content.ts';

const base = { map: skyMapFixture, instant: new Date('2026-12-07T23:10:00Z'), timeZone: 'Europe/Paris' };

describe('mapLabel', () => {
  it('describes the local date and time, the star count and the orientation', () => {
    const label = mapLabel({ ...base, highlighted: null });

    expect(label).toMatch(/December 8, 2026.*12:10\sAM with 3 stars, north at the top and east on the left\.$/);
  });

  it('names the highlighted constellation', () => {
    expect(mapLabel({ ...base, highlighted: 'Ori' })).toMatch(/Orion is highlighted\.$/);
  });
});

describe('mapFacts', () => {
  it('gives the star count and the lit part of the Moon', () => {
    expect(mapFacts(skyMapFixture, 5)).toEqual(['3 stars down to magnitude 5', 'The Moon is up, 42% lit.']);
  });

  it('says when the Moon is down', () => {
    expect(mapFacts(skyMapWithoutMoon, 5)).toContain('The Moon is below the horizon.');
  });
});
