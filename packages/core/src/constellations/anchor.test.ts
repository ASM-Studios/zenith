import { describe, expect, it } from 'vitest';
import type { ConstellationAnchor } from './anchor.ts';
import { constellationAnchors } from './anchor.ts';
import { loadSkyCatalog, parseSkyCatalog } from './catalog.ts';

const anchorOf = (anchors: ConstellationAnchor[], constellation: string): ConstellationAnchor => {
  const anchor = anchors.find((candidate) => candidate.constellation === constellation);
  if (anchor === undefined) throw new Error(`missing anchor for ${constellation}`);
  return anchor;
};

const circularDistance = (a: number, b: number): number => {
  const delta = Math.abs(a - b) % 360;
  return Math.min(delta, 360 - delta);
};

describe('constellationAnchors', () => {
  it('wraps the anchor right ascension across 0 degrees into [0, 360)', () => {
    const catalog = parseSkyCatalog(
      [
        [1, 350, 15, 1],
        [2, 10, 15, 1],
      ],
      { Abc: [[1, 2]] },
    );
    const [anchor] = constellationAnchors(catalog);
    if (anchor === undefined) throw new Error('missing anchor');
    expect(circularDistance(anchor.raDeg, 0)).toBeLessThan(1e-6);
    expect(anchor.raDeg).toBeGreaterThanOrEqual(0);
    expect(anchor.raDeg).toBeLessThan(360);
  });

  it('places the anchor of a pair symmetric in declination at their midpoint', () => {
    const catalog = parseSkyCatalog(
      [
        [1, 120, 10, 1],
        [2, 120, 30, 1],
      ],
      { Abc: [[1, 2]] },
    );
    expect(constellationAnchors(catalog)).toEqual([
      { constellation: 'Abc', raDeg: expect.closeTo(120, 9), decDeg: expect.closeTo(20, 9) },
    ]);
  });

  it('counts a star shared by several lines only once', () => {
    const rawStars = [
      [1, 0, 0, 1],
      [2, 90, 0, 1],
      [3, 0, 60, 1],
      [4, 45, 30, 1],
    ];
    const shared = constellationAnchors(
      parseSkyCatalog(rawStars, {
        Abc: [
          [1, 2],
          [1, 3],
          [1, 4],
        ],
      }),
    );
    const distinct = constellationAnchors(
      parseSkyCatalog(rawStars, {
        Abc: [
          [1, 2],
          [3, 4],
        ],
      }),
    );
    expect(anchorOf(shared, 'Abc').raDeg).toBeCloseTo(anchorOf(distinct, 'Abc').raDeg, 9);
    expect(anchorOf(shared, 'Abc').decDeg).toBeCloseTo(anchorOf(distinct, 'Abc').decDeg, 9);
  });

  it('returns anchors in the order constellations first appear in the lines', () => {
    const catalog = parseSkyCatalog(
      [
        [1, 0, 0, 1],
        [2, 10, 0, 1],
      ],
      { Xyz: [[1, 2]], Abc: [[2, 1]] },
    );
    expect(constellationAnchors(catalog).map(({ constellation }) => constellation)).toEqual(['Xyz', 'Abc']);
  });

  describe('on the real catalog', () => {
    const catalog = loadSkyCatalog();
    const anchors = constellationAnchors(catalog);

    it('gives one anchor per constellation drawn with lines', () => {
      const drawn = new Set(catalog.lines.map(({ constellation }) => constellation));
      expect(new Set(anchors.map(({ constellation }) => constellation))).toEqual(drawn);
      expect(anchors).toHaveLength(86);
    });

    it('places the Ursa Minor anchor above declination 65', () => {
      expect(anchorOf(anchors, 'UMi').decDeg).toBeGreaterThan(65);
    });

    it('places the Orion anchor near its belt', () => {
      const orion = anchorOf(anchors, 'Ori');
      expect(Math.abs(orion.raDeg - 81.67)).toBeLessThan(0.5);
      expect(Math.abs(orion.decDeg - 6.59)).toBeLessThan(0.5);
    });
  });
});
