import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../test/msw-server.js';
import { createMetNorwayProvider } from '../src/adapters/providers/met-norway/provider.ts';
import { metNorwayForecast, metNorwayForecastUrl } from './mocks/met-norway.handlers.ts';

const location = { latitude: 59.9139, longitude: 10.7522 };

describe('met-norway without a contact', () => {
  it('sends no custom header and asks again in full once the document expired', async () => {
    let now = Date.parse('2026-11-24T12:00:00Z');
    const received: { userAgent: string | null; ifModifiedSince: string | null }[] = [];
    server.use(
      http.get(metNorwayForecastUrl, ({ request }) => {
        received.push({
          userAgent: request.headers.get('user-agent'),
          ifModifiedSince: request.headers.get('if-modified-since'),
        });
        const headers = {
          Expires: new Date(now + 600_000).toUTCString(),
          'Last-Modified': 'Tue, 24 Nov 2026 11:50:00 GMT',
        };
        return HttpResponse.json(metNorwayForecast(), { headers });
      }),
    );
    const provider = createMetNorwayProvider({ now: () => now });

    await provider.getCurrent?.({ location });
    await provider.getDaily?.({ location });
    now += 600_001;
    await provider.getHourly?.({ location });

    expect(received.map((request) => request.ifModifiedSince)).toEqual([null, null]);
    expect(received.every((request) => !request.userAgent?.startsWith('zenith/'))).toBe(true);
  });
});
