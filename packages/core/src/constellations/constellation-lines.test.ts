import { afterEach, describe, expect, test, vi } from 'vitest';
import { linesByConstellation } from './constellation-lines.ts';
import { skyMapFixture } from '../testing/sky-map-fixture.ts';

describe('lines by constellation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test('groups the segments of each constellation', () => {
    const [ori, firstCyg, secondCyg] = skyMapFixture.lines;

    const groups = linesByConstellation(skyMapFixture);

    expect([...groups.keys()]).toEqual(['Ori', 'Cyg']);
    expect(groups.get('Ori')).toEqual([ori]);
    expect(groups.get('Cyg')).toEqual([firstCyg, secondCyg]);
  });

  test('groups on an engine without Map.groupBy, such as Hermes', () => {
    vi.spyOn(Map, 'groupBy').mockImplementation(() => {
      throw new TypeError('Map.groupBy is not a function');
    });

    expect(linesByConstellation(skyMapFixture).get('Cyg')).toHaveLength(2);
  });

  test('leaves out constellations with no segment on the map', () => {
    const groups = linesByConstellation({ ...skyMapFixture, lines: [] });

    expect(groups.size).toBe(0);
    expect(linesByConstellation(skyMapFixture).has('Cru')).toBe(false);
  });
});
