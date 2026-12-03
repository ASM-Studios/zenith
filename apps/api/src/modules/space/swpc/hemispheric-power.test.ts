import { ProviderInvalidResponseError } from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../../../../test/msw-server.js';
import { fetchHemisphericPower } from './hemispheric-power.ts';

const HEMI_URL = 'https://services.swpc.noaa.gov/text/aurora-nowcast-hemi-power.txt';

function serve(body: string) {
  server.use(http.get(HEMI_URL, () => HttpResponse.text(body)));
  return fetchHemisphericPower({});
}

describe('fetchHemisphericPower', () => {
  it('takes the newest reading with its times in UTC', async () => {
    const reading = await serve(
      [
        '# Observation        Forecast             North  South',
        '2026-12-01_00:00    2026-12-01_01:16      17      16',
        '2026-12-01_00:10    2026-12-01_01:26      21      19',
        '2026-12-01_00:05    2026-12-01_01:21      18      15',
      ].join('\n'),
    );

    expect(reading).toEqual({
      observationTime: '2026-12-01T00:10:00Z',
      forecastTime: '2026-12-01T01:26:00Z',
      northGigawatts: 21,
      southGigawatts: 19,
    });
  });

  it('passes a time already in ISO form through to validation', async () => {
    const reading = await serve('2026-12-01T00:10:00Z 2026-12-01T01:26:00Z 21 19');

    expect(reading.northGigawatts).toBe(21);
  });

  it('ignores comments and rows with missing values', async () => {
    const reading = await serve(
      [
        '# 2026-12-01_09:00    2026-12-01_10:00      99      99',
        '',
        '2026-12-01_00:00    2026-12-01_01:16      17      16',
        '2026-12-01_00:05    2026-12-01_01:21     n/a     n/a',
      ].join('\n'),
    );

    expect(reading.observationTime).toBe('2026-12-01T00:00:00Z');
    expect(reading.northGigawatts).toBe(17);
  });

  it('skips a malformed row', async () => {
    const reading = await serve(
      [
        '2026-12-01_00:00    2026-12-01_01:16      17      16',
        '2026-12-01_00:10    2026-12-01_01:26      abc     19',
        '2026-12-01_00:15    2026-12-01_01:31      12',
      ].join('\n'),
    );

    expect(reading.observationTime).toBe('2026-12-01T00:00:00Z');
  });

  it('rejects a file with no readable row', async () => {
    await expect(
      serve('# only a comment\n2026-12-01_00:05    2026-12-01_01:21     n/a     n/a\n'),
    ).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });
});
