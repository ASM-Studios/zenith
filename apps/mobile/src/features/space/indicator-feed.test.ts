import { describe, expect, it } from 'vitest';
import { indicatorPath, loadIndicator } from './indicator-feed.ts';

const attribution = {
  name: 'Open-Meteo',
  url: 'https://open-meteo.com',
  licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
};

describe('indicatorPath', () => {
  it('asks for the place by its coordinates', () => {
    expect(indicatorPath({ latitude: 48.85, longitude: 2.35 })).toBe('/api/indicator?latitude=48.85&longitude=2.35');
  });
});

describe('loadIndicator', () => {
  it('reads the hours and both source names from the indicator endpoint', async () => {
    const asked: string[] = [];
    const api = {
      get: async <T>(path: string, parse: (data: unknown) => T) => {
        asked.push(path);
        return parse({
          data: [{ time: '2026-12-08T23:00:00.000Z', visibilityPercent: 72.5, auroraScore: 31 }],
          provider: { id: 'open-meteo', attribution },
          spaceProvider: { id: 'swpc', attribution: { ...attribution, name: 'NOAA SWPC' } },
          updatedAt: '2026-12-08T22:05:00.000Z',
          status: 'stale',
        });
      },
    };

    const reading = await loadIndicator(api, { latitude: 48.85, longitude: 2.35 });

    expect(asked).toEqual(['/api/indicator?latitude=48.85&longitude=2.35']);
    expect(reading).toMatchObject({ status: 'stale', attributionName: 'Open-Meteo' });
    expect(reading.data.spaceAttributionName).toBe('NOAA SWPC');
    expect(reading.data.hours).toHaveLength(1);
  });
});
