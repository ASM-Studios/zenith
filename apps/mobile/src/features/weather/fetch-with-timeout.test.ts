import { describe, expect, it } from 'vitest';
import { withTimeout } from './fetch-with-timeout.ts';

const hangingUntilAborted: typeof fetch = (_input, init) =>
  new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
  });

describe('withTimeout', () => {
  it('aborts a request that does not answer in time', async () => {
    await expect(withTimeout(hangingUntilAborted, 10)('http://localhost:8080/api')).rejects.toThrow('aborted');
  });

  it('returns the response of a request that answers in time', async () => {
    const response = new Response('{}');

    await expect(withTimeout(async () => response, 1000)('http://localhost:8080/api')).resolves.toBe(response);
  });
});
