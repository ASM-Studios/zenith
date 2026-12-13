import { describe, expect, it } from 'vitest';
import { fetchSpaceReading, parseSpaceReading } from './space-reading.ts';

const numberSchema = {
  parse(data: unknown) {
    if (typeof data !== 'number') {
      throw new TypeError('expected number');
    }
    return data;
  },
};

const attribution = {
  name: 'NOAA SWPC',
  url: 'https://www.swpc.noaa.gov',
  licence: 'Public domain',
  licenceUrl: 'https://www.weather.gov/disclaimer',
};

const body = (overrides: Record<string, unknown> = {}) => ({
  data: 4,
  provider: { id: 'noaa-swpc', attribution },
  updatedAt: '2026-12-08T10:05:00.000Z',
  status: 'fresh',
  ...overrides,
});

describe('parseSpaceReading', () => {
  it('reads the data, the status, the update time and the source name', () => {
    expect(parseSpaceReading(body(), numberSchema)).toEqual({
      data: 4,
      status: 'fresh',
      updatedAt: new Date('2026-12-08T10:05:00.000Z'),
      attributionName: 'NOAA SWPC',
    });
  });

  it('keeps a stale status', () => {
    expect(parseSpaceReading(body({ status: 'stale' }), numberSchema).status).toBe('stale');
  });

  it.each([
    ['an unknown status', body({ status: 'old' })],
    ['an unreadable update time', body({ updatedAt: 'yesterday' })],
    ['a missing attribution', body({ provider: { id: 'x' } })],
    ['data of the wrong shape', body({ data: 'four' })],
    ['a body that is not an object', 'oops'],
  ])('rejects %s', (_name, input) => {
    expect(() => parseSpaceReading(input, numberSchema)).toThrow(/invalid|expected|required/i);
  });
});

describe('fetchSpaceReading', () => {
  it('asks the API for the path and parses what comes back', async () => {
    const asked: string[] = [];
    const api = {
      get: async <T>(path: string, parse: (data: unknown) => T) => {
        asked.push(path);
        return parse(body());
      },
    };

    const reading = await fetchSpaceReading(api, '/api/space-weather/kp', numberSchema);

    expect(asked).toEqual(['/api/space-weather/kp']);
    expect(reading.data).toBe(4);
  });
});
