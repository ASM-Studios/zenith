import { describe, expect, it } from 'vitest';
import { spacePanels } from './space-feeds.ts';

const attribution = {
  name: 'NOAA SWPC',
  url: 'https://www.swpc.noaa.gov',
  licence: 'Public domain',
  licenceUrl: 'https://www.weather.gov/disclaimer',
};

const bodies: Record<string, unknown> = {
  '/api/space-weather/kp': {
    current: { time: '2026-12-08T09:00:00.000Z', kp: 4.33 },
    forecast: [],
  },
  '/api/space-weather/solar-wind': {
    time: '2026-12-08T10:00:00.000Z',
    speedKmPerSecond: 400,
    densityPerCubicCentimeter: 5,
    bzNanotesla: -2,
  },
  '/api/space-weather/flares': [
    { beginTime: '2026-12-08T02:00:00.000Z', peakTime: null, endTime: null, classification: 'M1.4' },
  ],
  '/api/space-weather/hemispheric-power': {
    observationTime: '2026-12-08T10:00:00.000Z',
    forecastTime: '2026-12-08T10:45:00.000Z',
    northGigawatts: 40,
    southGigawatts: 35,
  },
};

function apiServing(unavailable: string[] = []) {
  const asked: string[] = [];
  return {
    asked,
    api: {
      get: async <T>(path: string, parse: (data: unknown) => T) => {
        asked.push(path);
        if (unavailable.includes(path)) {
          throw new Error('503');
        }
        return parse({
          data: bodies[path],
          provider: { id: 'noaa-swpc', attribution },
          updatedAt: '2026-12-08T10:05:00.000Z',
          status: 'fresh',
        });
      },
    },
  };
}

describe('space panels', () => {
  it('shows Kp, solar wind, flares and auroral power in that order', () => {
    expect(spacePanels.map((spec) => spec.title)).toEqual([
      'Geomagnetic activity (Kp)',
      'Solar wind',
      'Solar flares',
      'Auroral power',
    ]);
  });

  it.each(spacePanels.map((spec) => [spec.id, spec] as const))(
    'loads the %s panel from its feed',
    async (_id, spec) => {
      const { api, asked } = apiServing();

      const reading = await spec.load(api);

      expect(asked).toHaveLength(1);
      expect(asked[0]).toMatch(/^\/api\/space-weather\//);
      expect(reading.data.lines.length).toBeGreaterThan(0);
      expect(reading.attributionName).toBe('NOAA SWPC');
    },
  );

  it('fails the panel whose feed is unavailable without touching the others', async () => {
    const { api } = apiServing(['/api/space-weather/kp']);

    const results = await Promise.allSettled(spacePanels.map((spec) => spec.load(api)));

    expect(results.map((result) => result.status)).toEqual(['rejected', 'fulfilled', 'fulfilled', 'fulfilled']);
  });
});

describe('flares panel', () => {
  it('lists a reported flare by its class', async () => {
    const flares = spacePanels.find((spec) => spec.id === 'flares');
    const { api } = apiServing();

    expect((await flares?.load(api))?.data.lines[0]).toMatch(/^Class M1\.4, began /);
  });

  it('rejects a flares response that is not a list', async () => {
    const flares = spacePanels.find((spec) => spec.id === 'flares');
    const api = {
      get: async <T>(_path: string, parse: (data: unknown) => T) =>
        parse({
          data: { not: 'a list' },
          provider: { id: 'noaa-swpc', attribution },
          updatedAt: '2026-12-08T10:05:00.000Z',
          status: 'fresh',
        }),
    };

    await expect(flares?.load(api)).rejects.toThrow('invalid flares response');
  });
});
