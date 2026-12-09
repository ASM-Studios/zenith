import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { json, stubApi } from '../../test/stub-api.ts';
import { auroraOvalPath } from './aurora-oval.ts';
import { auroraForecastTime, auroraReadingBody, auroraSamplePoints } from './aurora-test-readings.ts';
import { useAuroraOval } from './useAuroraOval.ts';

describe('useAuroraOval', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test('starts loading then holds the oval', async () => {
    stubApi({ [auroraOvalPath]: json(200, { ...auroraReadingBody(), status: 'stale' }) });

    const { result } = renderHook(() => useAuroraOval());

    expect(result.current).toEqual({ kind: 'loading' });
    await waitFor(() => {
      expect(result.current.kind).toBe('ready');
    });
    expect(result.current).toMatchObject({
      kind: 'ready',
      reading: { status: 'stale' },
      data: { forecastTime: auroraForecastTime, points: auroraSamplePoints },
    });
  });

  test('reports the oval unavailable when the API has no data', async () => {
    stubApi({ [auroraOvalPath]: json(503, { error: 'no_data' }) });

    const { result } = renderHook(() => useAuroraOval());

    await waitFor(() => {
      expect(result.current).toEqual({ kind: 'unavailable' });
    });
  });

  test('ignores a reply that arrives after unmount', async () => {
    const fetch = stubApi({ [auroraOvalPath]: json(200, auroraReadingBody()) });

    const { result, unmount } = renderHook(() => useAuroraOval());
    unmount();
    await Promise.all(fetch.mock.results.map(({ value }) => value));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(fetch).toHaveBeenCalledOnce();
    expect(result.current).toEqual({ kind: 'loading' });
  });
});
