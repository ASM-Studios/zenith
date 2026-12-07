import { describe, expect, test } from 'vitest';
import { linesByConstellation } from './constellation-lines.ts';
import { skyMapFixture } from './sky-map-fixture.ts';

describe('lines by constellation', () => {
  test('groups the segments of each constellation', () => {
    const [ori, firstCyg, secondCyg] = skyMapFixture.lines;

    const groups = linesByConstellation(skyMapFixture);

    expect([...groups.keys()]).toEqual(['Ori', 'Cyg']);
    expect(groups.get('Ori')).toEqual([ori]);
    expect(groups.get('Cyg')).toEqual([firstCyg, secondCyg]);
  });

  test('leaves out constellations with no segment on the map', () => {
    const groups = linesByConstellation({ ...skyMapFixture, lines: [] });

    expect(groups.size).toBe(0);
    expect(linesByConstellation(skyMapFixture).has('Cru')).toBe(false);
  });
});
