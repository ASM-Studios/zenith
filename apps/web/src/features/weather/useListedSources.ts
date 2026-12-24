import type { GeoPoint, WeatherDataType } from '@zenith/core';
import { useEffect, useState } from 'react';
import { fetchWeatherSources } from '../../api/weather-sources.ts';
import { sourceChoices, toSourceChoice } from './source-choices.ts';
import type { SourceChoice } from './SourceSelector.tsx';

type Settled = { key: string; choices: SourceChoice[] };

export function useListedSources(dataType: WeatherDataType, location: GeoPoint): readonly SourceChoice[] | null {
  const { latitude, longitude } = location;
  const key = `${dataType}:${latitude}:${longitude}`;
  const [settled, setSettled] = useState<Settled | null>(null);

  useEffect(() => {
    let current = true;
    void fetchWeatherSources(dataType, { latitude, longitude })
      .then((sources) => sources.map(toSourceChoice))
      .catch(() => sourceChoices(dataType, { latitude, longitude }))
      .then((choices) => {
        if (current) {
          setSettled({ key, choices });
        }
      });
    return () => {
      current = false;
    };
  }, [dataType, latitude, longitude, key]);

  return settled?.key === key ? settled.choices : null;
}
