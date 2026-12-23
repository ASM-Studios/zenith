import { describe, expect, test } from 'vitest';
import { constellationLabelPoint } from './constellation-label.ts';
import { skyMapFixture } from '../testing/sky-map-fixture.ts';

describe('constellation label point', () => {
  test('sits at the mean of the drawn line ends of the constellation', () => {
    const map = {
      ...skyMapFixture,
      lines: [
        { constellation: 'Ori', from: { x: 0, y: 0 }, to: { x: 0.4, y: 0 } },
        { constellation: 'Ori', from: { x: 0.4, y: 0 }, to: { x: 0.4, y: 0.4 } },
        { constellation: 'Tau', from: { x: -1, y: -1 }, to: { x: -0.8, y: -0.8 } },
      ],
    };

    const point = constellationLabelPoint(map, 'Ori');

    expect(point?.x).toBeCloseTo(0.3);
    expect(point?.y).toBeCloseTo(0.1);
  });

  test('is absent when the constellation has no line on the map', () => {
    expect(constellationLabelPoint(skyMapFixture, 'Cru')).toBeNull();
  });
});
