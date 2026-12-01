import type { GeoPoint, WeatherDataType } from '@zenith/core';
import { useEffect, useState } from 'react';
import type { ReadingState } from './reading-state.ts';
import { useWeatherClient } from './useWeatherClient.ts';

type Settled<T> = { key: string; state: ReadingState<T> };

export function useWeatherReading<T>(
  dataType: WeatherDataType,
  location: GeoPoint,
  parse: (data: unknown) => T,
  preferredId?: string,
): ReadingState<T> {
  const client = useWeatherClient();
  const { latitude, longitude } = location;
  const key = `${dataType}:${latitude}:${longitude}:${preferredId ?? ''}`;
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    let current = true;
    void client
      .get(dataType, { latitude, longitude }, preferredId === undefined ? [] : [preferredId])
      .then((reading): ReadingState<T> => ({ kind: 'ready', reading, data: parse(reading.data) }))
      .catch((): ReadingState<T> => ({ kind: 'unavailable' }))
      .then((state) => {
        if (current) {
          setSettled({ key, state });
        }
      });
    return () => {
      current = false;
    };
  }, [client, dataType, latitude, longitude, parse, preferredId, key]);

  return settled?.key === key ? settled.state : { kind: 'loading' };
}
