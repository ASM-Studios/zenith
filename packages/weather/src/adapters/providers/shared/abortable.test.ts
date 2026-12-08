import { ProviderTimeoutError } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { untilAborted } from './abortable.ts';

function pending() {
  const { promise, resolve } = Promise.withResolvers<string>();
  return { promise, settle: resolve };
}

describe('untilAborted', () => {
  it('passes the result through without a signal', async () => {
    await expect(untilAborted(Promise.resolve('feed'), 'stub')).resolves.toBe('feed');
  });

  it('passes the result or the failure through when the signal does not fire', async () => {
    const signal = new AbortController().signal;

    await expect(untilAborted(Promise.resolve('feed'), 'stub', signal)).resolves.toBe('feed');
    await expect(untilAborted(Promise.reject(new Error('down')), 'stub', signal)).rejects.toThrow('down');
  });

  it('gives up with a timeout when the signal fires first, leaving the work running', async () => {
    const work = pending();
    const controller = new AbortController();
    const waiting = untilAborted(work.promise, 'stub', controller.signal);

    controller.abort();
    work.settle('feed');

    await expect(waiting).rejects.toBeInstanceOf(ProviderTimeoutError);
    await expect(work.promise).resolves.toBe('feed');
  });

  it('gives up at once on a signal already fired', async () => {
    await expect(untilAborted(pending().promise, 'stub', AbortSignal.abort())).rejects.toMatchObject({
      providerId: 'stub',
      kind: 'timeout',
    });
  });
});
