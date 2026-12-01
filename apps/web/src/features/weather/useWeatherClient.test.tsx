import { cleanup, renderHook } from '@testing-library/react';
import type { WeatherClient } from '@zenith/weather';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { useWeatherClient } from './useWeatherClient.ts';
import { WeatherClientContext } from './weather-client-context.ts';

afterEach(cleanup);

describe('weather client hook', () => {
  test('uses the client given by the context', () => {
    const client: WeatherClient = { get: () => Promise.reject(new Error('unused')) };
    const wrapper = ({ children }: { children: ReactNode }) => (
      <WeatherClientContext value={client}>{children}</WeatherClientContext>
    );

    expect(renderHook(() => useWeatherClient(), { wrapper }).result.current).toBe(client);
  });

  test('shares one default client when no context gives one', () => {
    const first = renderHook(() => useWeatherClient()).result.current;
    const second = renderHook(() => useWeatherClient()).result.current;

    expect(second).toBe(first);
  });
});
