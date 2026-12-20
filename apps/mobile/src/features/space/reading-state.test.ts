import { describe, expect, it } from 'vitest';
import { settle, type SpaceReading } from './reading-state.ts';

const reading: SpaceReading<number> = {
  data: 3,
  status: 'fresh',
  updatedAt: new Date('2026-12-08T10:05:00.000Z'),
  attributionName: 'NOAA SWPC',
};

describe('settle', () => {
  it('is ready with the reading once it loads', async () => {
    expect(await settle(async () => reading)).toEqual({ kind: 'ready', reading });
  });

  it('is unavailable when the load fails', async () => {
    expect(await settle(async () => Promise.reject(new Error('offline')))).toEqual({ kind: 'unavailable' });
  });
});
