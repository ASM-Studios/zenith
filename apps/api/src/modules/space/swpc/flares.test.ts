import { ProviderInvalidResponseError } from '@zenith/core';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { server } from '../../../../../../test/msw-server.js';
import { fetchFlares } from './flares.ts';

const FLARES_URL = 'https://services.swpc.noaa.gov/json/goes/primary/xray-flares-7-day.json';

function flare(begin_time: string, max_class: string | null, overrides: Record<string, unknown> = {}) {
  return {
    time_tag: begin_time,
    begin_time,
    begin_class: 'B1.3',
    max_time: begin_time,
    max_class,
    max_xrlong: 2.0e-7,
    max_ratio: null,
    max_ratio_time: null,
    current_int_xrlong: 1.1e-4,
    end_time: '2026-11-25T02:33:00Z',
    end_class: 'B1.6',
    satellite: 18,
    ...overrides,
  };
}

function flaresFrom(body: unknown) {
  server.use(http.get(FLARES_URL, () => HttpResponse.json(body)));
  return fetchFlares({});
}

describe('SWPC solar flares', () => {
  it('maps each flare with its peak class, oldest first', async () => {
    const flares = await flaresFrom([
      flare('2026-11-26T10:00:00Z', 'M2.1', { end_time: '2026-11-26T10:05:00Z' }),
      flare('2026-11-25T02:24:00Z', 'C1.5', { max_time: '2026-11-25T02:29:00Z' }),
    ]);

    expect(flares).toEqual([
      {
        beginTime: '2026-11-25T02:24:00Z',
        peakTime: '2026-11-25T02:29:00Z',
        endTime: '2026-11-25T02:33:00Z',
        classification: 'C1.5',
      },
      {
        beginTime: '2026-11-26T10:00:00Z',
        peakTime: '2026-11-26T10:00:00Z',
        endTime: '2026-11-26T10:05:00Z',
        classification: 'M2.1',
      },
    ]);
  });

  it('keeps a flare in progress with a null end', async () => {
    const flares = await flaresFrom([flare('2026-11-27T08:00:00Z', 'X1.0', { end_time: null })]);

    expect(flares).toEqual([
      {
        beginTime: '2026-11-27T08:00:00Z',
        peakTime: '2026-11-27T08:00:00Z',
        endTime: null,
        classification: 'X1.0',
      },
    ]);
  });

  it('skips an invalid row without losing the others', async () => {
    const flares = await flaresFrom([
      flare('2026-11-25T02:24:00Z', 'C1.5'),
      flare('2026-11-26T10:00:00Z', null),
      flare('2026-11-27T10:00:00Z', 'M1.0', { max_time: '2026-11-27T09:00:00Z' }),
    ]);

    expect(flares.map((item) => item.classification)).toEqual(['C1.5']);
  });

  it('returns an empty list when nothing flared', async () => {
    const flares = await flaresFrom([]);

    expect(flares).toEqual([]);
  });

  it('rejects a product where no row is readable', async () => {
    await expect(flaresFrom([{ time_tag: 'yesterday' }])).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });

  it('rejects a body that is not a list', async () => {
    await expect(flaresFrom({ flares: [] })).rejects.toBeInstanceOf(ProviderInvalidResponseError);
  });
});
