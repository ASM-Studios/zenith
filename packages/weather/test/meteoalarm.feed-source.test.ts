import { ProviderTimeoutError } from '@zenith/core';
import { delay, http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../test/msw-server.js';
import { createFeedSource } from '../src/adapters/providers/meteoalarm/feed-source.ts';
import { meteoAlarmFeedUrl } from './mocks/meteoalarm.handlers.ts';
import sweden from './fixtures/meteoalarm/sweden.json' with { type: 'json' };

function countedFeed(respond: () => Promise<Response> | Response = () => HttpResponse.json(sweden)) {
  const calls = { count: 0 };
  server.use(
    http.get(meteoAlarmFeedUrl, () => {
      calls.count += 1;
      return respond();
    }),
  );
  return calls;
}

function clock() {
  let now = new Date('2026-12-09T08:00:00Z');
  return {
    now: () => now,
    advanceMinutes(minutes: number) {
      now = new Date(now.getTime() + minutes * 60_000);
    },
  };
}

describe('meteoalarm feed source', () => {
  it.each([
    [4, 1],
    [5, 2],
  ])('asked again after %i minutes, has fetched the country feed %i times', async (minutes, fetches) => {
    const calls = countedFeed();
    const time = clock();
    const source = createFeedSource(time.now);

    await source.warnings('SE');
    time.advanceMinutes(minutes);
    await source.warnings('SE');

    expect(calls.count).toBe(fetches);
  });

  it('shares one request between callers asking at the same time', async () => {
    const calls = countedFeed();
    const source = createFeedSource(clock().now);

    const [first, second] = await Promise.all([source.warnings('SE'), source.warnings('SE')]);

    expect(calls.count).toBe(1);
    expect(second).toBe(first);
  });

  it('serves the second caller when the first one gives up', async () => {
    countedFeed(async () => {
      await delay(20);
      return HttpResponse.json(sweden);
    });
    const source = createFeedSource(clock().now);
    const impatient = new AbortController();

    const first = source.warnings('SE', impatient.signal);
    const second = source.warnings('SE');
    impatient.abort();

    await expect(first).rejects.toBeInstanceOf(ProviderTimeoutError);
    await expect(second).resolves.not.toHaveLength(0);
  });

  it('tries again on the next call after a failed request', async () => {
    let failing = true;
    const calls = countedFeed(() => (failing ? new HttpResponse(null, { status: 503 }) : HttpResponse.json(sweden)));
    const source = createFeedSource(clock().now);

    await expect(source.warnings('SE')).rejects.toMatchObject({ kind: 'unavailable' });
    failing = false;
    await expect(source.warnings('SE')).resolves.not.toHaveLength(0);
    expect(calls.count).toBe(2);
  });
});
