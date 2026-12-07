import { describe, expect, it } from 'vitest';
import { paris, sydney } from '../ephemeris/test-fixtures.ts';
import { skyMap } from './sky-map.ts';
import type { SkyMap } from './sky-map.ts';

const parisWinterEvening = new Date('2024-01-15T21:00:00Z');
const parisSummerEvening = new Date('2024-07-15T20:00:00Z');

const constellations = (map: SkyMap): Set<string> => new Set(map.lines.map((line) => line.constellation));

const radius = ({ x, y }: { x: number; y: number }): number => Math.hypot(x, y);

describe('skyMap', () => {
  const winterMap = skyMap(paris, parisWinterEvening);

  it('shows Orion from Paris on a January evening', () => {
    expect(constellations(winterMap)).toContain('Ori');
  });

  it('hides Orion from Paris on a July evening', () => {
    expect(constellations(skyMap(paris, parisSummerEvening))).not.toContain('Ori');
  });

  it('never shows the Southern Cross from Paris', () => {
    expect(constellations(winterMap)).not.toContain('Cru');
    expect(constellations(skyMap(paris, parisSummerEvening))).not.toContain('Cru');
  });

  it('shows the Southern Cross from Sydney', () => {
    expect(constellations(skyMap(sydney, parisWinterEvening))).toContain('Cru');
  });

  it('keeps every star and line endpoint inside the horizon disc', () => {
    const points = [...winterMap.stars, ...winterMap.lines.flatMap((line) => [line.from, line.to])];
    expect(points.every((point) => radius(point) <= winterMap.horizonRadius + 1e-9)).toBe(true);
  });

  it('shows a few thousand naked-eye stars', () => {
    expect(winterMap.stars.length).toBeGreaterThan(2000);
    expect(winterMap.stars.length).toBeLessThan(5000);
  });

  it('drops stars fainter than the magnitude limit', () => {
    const brightMap = skyMap(paris, parisWinterEvening, { magnitudeLimit: 2 });
    expect(brightMap.stars.every((star) => star.magnitude <= 2)).toBe(true);
    expect(brightMap.stars.length).toBeLessThan(winterMap.stars.length);
  });

  it('keeps constellation lines whose faint endpoints are visible but filtered out', () => {
    expect(skyMap(paris, parisWinterEvening, { magnitudeLimit: 2 }).lines).toHaveLength(winterMap.lines.length);
  });

  it('places the four cardinal points on the rim, north at the top and east on the left', () => {
    const byLabel = Object.fromEntries(winterMap.cardinals.map(({ label, x, y }) => [label, { x, y }]));
    expect(byLabel.N?.y).toBeCloseTo(-1);
    expect(byLabel.E?.x).toBeCloseTo(-1);
    expect(byLabel.S?.y).toBeCloseTo(1);
    expect(byLabel.W?.x).toBeCloseTo(1);
  });

  it('shows the full Moon high over Paris at midnight in winter', () => {
    const moon = skyMap(paris, new Date('2024-12-15T23:30:00Z')).moon;
    expect(moon?.fraction).toBeGreaterThan(0.95);
    expect(radius(moon ?? { x: 1, y: 1 })).toBeLessThan(0.5);
  });

  it('has no Moon when the full Moon is below the horizon at noon', () => {
    expect(skyMap(paris, new Date('2024-12-16T11:30:00Z')).moon).toBeNull();
  });
});
