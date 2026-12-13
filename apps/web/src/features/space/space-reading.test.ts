import { afterEach, describe, expect, test, vi } from 'vitest';
import { z } from 'zod';
import { json, stubApi } from '../../test/stub-api.ts';
import { fetchSpaceReading, parseSpaceReading } from './space-reading.ts';
import { auroraAttribution, auroraUpdatedAt } from './aurora-test-readings.ts';
import { spaceReadingBody } from './space-test-readings.ts';

const NumberSchema = z.number();

describe('space reading', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('reads the data, the provider attribution and the update time', () => {
    const { reading, data } = parseSpaceReading(spaceReadingBody(7), NumberSchema);

    expect(data).toBe(7);
    expect(reading).toEqual({
      data: 7,
      provider: { id: 'noaa-swpc', attribution: auroraAttribution },
      updatedAt: auroraUpdatedAt,
      status: 'fresh',
    });
  });

  test('rejects data that does not match the schema', () => {
    expect(() => parseSpaceReading(spaceReadingBody('seven'), NumberSchema)).toThrow(/expected number/);
  });

  test('keeps the stale status of the reading', () => {
    expect(parseSpaceReading(spaceReadingBody(7, 'stale'), NumberSchema).reading.status).toBe('stale');
  });

  test('fetches and parses the reading at the given path', async () => {
    stubApi({ '/api/space-weather/x': json(200, spaceReadingBody(3)) });

    expect((await fetchSpaceReading('/api/space-weather/x', NumberSchema)).data).toBe(3);
  });
});
