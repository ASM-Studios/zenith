import { createCache } from '@zenith/cache';
import { memoryStore } from '@zenith/weather/testing';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { redisNamespace } from './redis-namespace.ts';

describe('redisNamespace', () => {
  it('keeps the existing keys when the offline mode is off', () => {
    expect(redisNamespace({ offline: false })).toBe('zenith:');
  });

  it('never shows an entry of one mode to the other on the same store', async () => {
    const { store } = memoryStore();
    const logger = { warn: () => undefined };
    const [real, demo] = [false, true].map((offline) =>
      createCache(store, { logger, prefix: redisNamespace({ offline }) }),
    );

    await real?.set('space-weather:kp', 'real', 60);
    expect(await demo?.get('space-weather:kp', z.string())).toBeNull();

    await demo?.set('space-weather:kp', 'demo', 60);
    expect((await real?.get('space-weather:kp', z.string()))?.value).toBe('real');
  });
});
