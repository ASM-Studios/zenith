import { http, HttpResponse } from 'msw';
import { createCache } from '@zenith/cache';
import { memoryStore } from '@zenith/weather/testing';
import { describe, expect, it, vi } from 'vitest';
import { server } from '../../../../test/msw-server.ts';
import { createNotificationsJob } from './notifications.job.ts';

const evaluateUrl = 'http://api.test/internal/notifications/evaluate';
const context = () => ({
  logger: { info: vi.fn<(obj: object, msg: string) => void>() },
  cache: createCache(memoryStore().store, { logger: { warn: vi.fn<(obj: object, msg: string) => void>() } }),
});
const job = () => createNotificationsJob({ apiUrl: 'http://api.test', token: 'the-token' });

describe('notifications job', () => {
  it('posts to the internal route with the shared token', async () => {
    let token: string | null = null;
    server.use(
      http.post(evaluateUrl, ({ request }) => {
        token = request.headers.get('x-internal-token');
        return HttpResponse.json({ summary: { sent: 1 } });
      }),
    );

    const result = await job().run(context());

    expect(token).toBe('the-token');
    expect(result).toEqual({ summary: { sent: 1 } });
  });

  it('fails when the API refuses the call', async () => {
    server.use(http.post(evaluateUrl, () => new HttpResponse(null, { status: 401 })));

    await expect(job().run(context())).rejects.toThrow(/401/);
  });
});
