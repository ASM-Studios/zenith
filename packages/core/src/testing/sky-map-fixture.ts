import type { SkyMap } from '../constellations/sky-map.ts';

export const skyMapFixture: SkyMap = {
  stars: [
    { hr: 2061, magnitude: 0.5, x: 0.2, y: -0.3 },
    { hr: 1713, magnitude: 0.1, x: -0.4, y: 0.1 },
    { hr: 1948, magnitude: 1.7, x: 0, y: 0 },
  ],
  lines: [
    { constellation: 'Ori', from: { x: 0.2, y: -0.3 }, to: { x: -0.4, y: 0.1 } },
    { constellation: 'Cyg', from: { x: 0.5, y: 0.5 }, to: { x: 0.6, y: 0.4 } },
    { constellation: 'Cyg', from: { x: 0.6, y: 0.4 }, to: { x: 0.7, y: 0.5 } },
  ],
  moon: { x: 0.1, y: 0.1, fraction: 0.42 },
  horizonRadius: 1,
  cardinals: [
    { label: 'N', x: 0, y: -1 },
    { label: 'E', x: -1, y: 0 },
    { label: 'S', x: 0, y: 1 },
    { label: 'W', x: 1, y: 0 },
  ],
};

export const skyMapWithoutMoon: SkyMap = { ...skyMapFixture, moon: null };
