import type { GeoPoint, WeatherDataType } from '@zenith/core';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { SourceSelector } from './SourceSelector.tsx';
import { useSourceChoices } from './useSourceChoices.ts';
import { useSourcePreferences } from './useSourcePreferences.ts';
import { useWeatherReading } from './useWeatherReading.ts';
import { WeatherSection } from './WeatherSection.tsx';

type Props<T> = {
  dataType: WeatherDataType;
  location: GeoPoint;
  title: string;
  parse: (data: unknown) => T;
  children: (data: T) => ReactNode;
};

export function ReadingSection<T>({ dataType, location, title, parse, children }: Props<T>) {
  const { t } = useTranslation();
  const choices = useSourceChoices(dataType, location);
  const { preferences, choose } = useSourcePreferences();
  const chosen = preferences[dataType] ?? null;
  const state = useWeatherReading(dataType, location, parse, chosen ?? preferences.weather);
  const selector = (
    <SourceSelector
      label={t('weather.sourceChoice.label', { section: title })}
      choices={choices}
      value={chosen}
      onChange={(id) => void choose(dataType, id)}
    />
  );
  return (
    <WeatherSection title={title} state={state} controls={selector}>
      {children}
    </WeatherSection>
  );
}
