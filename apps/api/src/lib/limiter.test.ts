import { setImmediate } from 'node:timers/promises';
import { describe, expect, it } from 'vitest';
import { createLimiter } from './limiter.ts';

describe('createLimiter', () => {
  it('never runs more tasks at once than its maximum', async () => {
    const limit = createLimiter(2);
    let running = 0;
    let peak = 0;
    const task = async (value: number) => {
      running += 1;
      peak = Math.max(peak, running);
      await setImmediate();
      running -= 1;
      return value;
    };

    const results = await Promise.all([1, 2, 3, 4, 5].map((value) => limit(() => task(value))));

    expect(results).toEqual([1, 2, 3, 4, 5]);
    expect(peak).toBe(2);
  });

  it('frees the slot of a rejected task', async () => {
    const limit = createLimiter(1);
    const failed = limit(() => Promise.reject(new Error('down')));
    const next = limit(() => Promise.resolve('ran'));

    await expect(failed).rejects.toThrow('down');
    await expect(next).resolves.toBe('ran');
  });
});
