import type { GeoPoint, WeatherDataType } from '@zenith/core';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../../api/api.ts';
import { bundledSourceChoices, loadSourceChoices, type SourceChoice } from './source-choices.ts';
import { fetchWeatherSources } from './weather-sources-api.ts';

export function useSourceChoices(
  dataType: WeatherDataType,
  { latitude, longitude }: GeoPoint,
): readonly SourceChoice[] {
  const [loaded, setLoaded] = useState<SourceChoice[] | null>(null);

  useEffect(() => {
    let current = true;
    void loadSourceChoices((type, location) => fetchWeatherSources(api, type, location), dataType, {
      latitude,
      longitude,
    }).then((choices) => {
      if (current) {
        setLoaded(choices);
      }
    });
    return () => {
      current = false;
    };
  }, [dataType, latitude, longitude]);

  const bundled = useMemo(
    () => bundledSourceChoices(dataType, { latitude, longitude }),
    [dataType, latitude, longitude],
  );
  return loaded ?? bundled;
}
