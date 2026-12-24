import type { GeoPoint, WeatherDataType } from '@zenith/core';
import type { WeatherClient } from '@zenith/weather';
import { useEffect, useState } from 'react';
import type { ReadingState } from './reading-state.ts';
import { useWeatherClient } from './useWeatherClient.ts';

async function readSource<T>(
  client: WeatherClient,
  dataType: WeatherDataType,
  location: GeoPoint,
  id: string,
  parse: (data: unknown) => T,
): Promise<ReadingState<T>> {
  try {
    const reading = await client.get(dataType, location, [id]);
    return reading.provider.id === id ? { kind: 'ready', reading, data: parse(reading.data) } : { kind: 'unavailable' };
  } catch {
    return { kind: 'unavailable' };
  }
}

export function useSourceReadings<T>(
  dataType: WeatherDataType,
  location: GeoPoint,
  ids: readonly string[],
  parse: (data: unknown) => T,
): (id: string) => ReadingState<T> {
  const client = useWeatherClient();
  const { latitude, longitude } = location;
  const place = `${dataType}:${latitude}:${longitude}`;
  const requested = ids.join(',');
  const [settled, setSettled] = useState<Record<string, ReadingState<T>>>({});

  useEffect(() => {
    let current = true;
    for (const id of requested.split(',').filter(Boolean)) {
      void readSource(client, dataType, { latitude, longitude }, id, parse).then((state) => {
        if (current) {
          setSettled((others) => ({ ...others, [`${place}:${id}`]: state }));
        }
      });
    }
    return () => {
      current = false;
    };
  }, [client, dataType, latitude, longitude, parse, place, requested]);

  return (id) => settled[`${place}:${id}`] ?? { kind: 'loading' };
}
