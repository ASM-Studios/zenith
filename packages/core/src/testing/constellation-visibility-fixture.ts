import type { ConstellationVisibility } from '../constellations/visibility.ts';

export const orionVisibility: ConstellationVisibility = {
  constellation: 'Ori',
  window: { from: new Date('2026-12-07T19:00:00Z'), to: new Date('2026-12-08T04:00:00Z') },
  bestTime: new Date('2026-12-08T00:10:00Z'),
  altitude: 41.6,
  azimuth: 180,
  direction: 'S',
};

export const cygnusVisibility: ConstellationVisibility = {
  ...orionVisibility,
  constellation: 'Cyg',
  altitude: 30,
  direction: 'NW',
};
