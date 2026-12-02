import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { useCurrentTime } from './useCurrentTime.ts';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-03-20T11:00:00Z'));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('current time', () => {
  test('moves forward every minute', () => {
    const { result } = renderHook(() => useCurrentTime());

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(result.current.toISOString()).toBe('2026-03-20T11:01:00.000Z');
  });
});
