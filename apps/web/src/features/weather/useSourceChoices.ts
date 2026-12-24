import type { GeoPoint, WeatherDataType } from '@zenith/core';
import { sourceChoices } from './source-choices.ts';
import type { SourceChoice } from './SourceSelector.tsx';
import { useListedSources } from './useListedSources.ts';

export function useSourceChoices(dataType: WeatherDataType, location: GeoPoint): readonly SourceChoice[] {
  return useListedSources(dataType, location) ?? sourceChoices(dataType, location);
}
