import { orionVisibility } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { constellationRow, jumpAnnouncement, nightSummary } from './constellation-rows.ts';

const PARIS = 'Europe/Paris';
const plain = (text: string): string => text.replace(/\s/g, ' ');

describe('constellationRow', () => {
  it('says everything the row shows in its label', () => {
    const row = constellationRow(orionVisibility, PARIS, true);

    expect(plain(row.label)).toBe(
      'Orion. Visible now. Visible 08:00 PM to 05:00 AM. Best time 01:10 AM, south, 41.6° high',
    );
    expect(row.hint).toBe('Highlights it on the map');
    expect(row.toggleLabel).toBe('Show Orion on the map');
  });

  it('announces the jump to the best time of a constellation that is not up', () => {
    const row = constellationRow(orionVisibility, PARIS, false);

    expect(row.label).not.toContain('Visible now');
    expect(plain(row.hint)).toBe('Moves the map to 01:10 AM and highlights it');
  });
});

describe('nightSummary', () => {
  const night = { from: new Date('2026-12-07T17:30:00Z'), to: new Date('2026-12-08T06:30:00Z') };

  it('gives the hours of the night', () => {
    expect(nightSummary(night, 3, PARIS).map(plain)).toEqual([
      'Night from 06:30 PM to 07:30 AM, constellations at least 15° up.',
    ]);
  });

  it('says when no constellation rises high enough', () => {
    expect(nightSummary(night, 0, PARIS)).toContain('No constellation rises high enough tonight.');
  });

  it('says when the sky does not get dark', () => {
    expect(nightSummary(null, 0, PARIS)).toEqual(['The sky does not get dark enough tonight.']);
  });
});

describe('jumpAnnouncement', () => {
  it('gives the new time and the highlighted constellation', () => {
    expect(plain(jumpAnnouncement('Ori', orionVisibility.bestTime, PARIS))).toBe(
      'Map moved to 01:10 AM, Orion is highlighted.',
    );
  });
});
