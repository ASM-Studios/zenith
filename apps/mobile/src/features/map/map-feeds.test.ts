import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadAuroraOval, loadCloudTime, loadPlaceAurora, loadRadarFrames } from './map-feeds.ts';

const USER_AGENT = expect.stringMatching(/^Zenith\/\d+\.\d+\.\d+ \(\+https:\/\/github\.com\/ASM-Studios\/zenith\)$/);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function answerWith(response: Response) {
  const fetch = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () => response);
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

function apiAnswering(data: unknown) {
  const asked: string[] = [];
  const attribution = {
    name: 'NOAA SWPC',
    url: 'https://www.swpc.noaa.gov',
    licence: 'Public domain',
    licenceUrl: 'https://www.weather.gov/disclaimer',
  };
  const body = { data, provider: { id: 'noaa', attribution }, updatedAt: '2026-12-24T10:00:00.000Z', status: 'fresh' };
  return {
    asked,
    get: async <T>(path: string, parse: (data: unknown) => T) => {
      asked.push(path);
      return parse(body);
    },
  };
}

describe('loadRadarFrames', () => {
  it('reads the frames and names the app to RainViewer', async () => {
    const past = [{ time: 1_766_570_400, path: '/v2/radar/abc123' }];
    const fetch = answerWith(Response.json({ host: 'https://tilecache.rainviewer.com', radar: { past } }));

    const frames = await loadRadarFrames();

    expect(frames).toHaveLength(1);
    expect(fetch.mock.calls[0]?.[0]).toBe('https://api.rainviewer.com/public/weather-maps.json');
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({ credentials: 'omit', headers: { 'User-Agent': USER_AGENT } });
  });

  it('fails when the host refuses the request', async () => {
    answerWith(new Response('', { status: 429 }));
    await expect(loadRadarFrames()).rejects.toThrow('answered 429');
  });

  it('gives up after ten seconds', async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'fetch',
      (_url: string, { signal }: RequestInit) =>
        new Promise((_resolve, reject) => {
          signal?.addEventListener('abort', () => reject(new Error('aborted')));
        }),
    );
    const failure = loadRadarFrames().catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(10_000);
    expect(await failure).toEqual(new Error('aborted'));
  });
});

describe('loadCloudTime', () => {
  it('reads the time of the latest satellite image', async () => {
    answerWith(new Response('<Dimension name="time" default="2026-12-24T10:00:00Z">x</Dimension>'));
    expect(await loadCloudTime()).toBe('2026-12-24T10:00:00Z');
  });
});

describe('aurora feeds', () => {
  const forecastTime = '2026-12-24T10:30:00.000Z';

  it('reads the oval, even with no active point', async () => {
    const api = apiAnswering({ forecastTime, points: [] });
    expect((await loadAuroraOval(api)).data).toEqual({ forecastTime, points: [] });
    expect(api.asked).toEqual(['/api/space-weather/aurora/oval']);
  });

  it('reads the chance at the coordinates of the place', async () => {
    const api = apiAnswering({ forecastTime, probabilityPercent: 12 });
    expect((await loadPlaceAurora(api, { latitude: 69.6, longitude: 18.9 })).data.probabilityPercent).toBe(12);
    expect(api.asked).toEqual(['/api/space-weather/aurora/probability?latitude=69.6&longitude=18.9']);
  });
});
