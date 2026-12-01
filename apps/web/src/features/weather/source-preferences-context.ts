import type { WeatherDataType } from '@zenith/core';
import { createContext } from 'react';
import type { SourcePreferences } from '../../api/preferences.ts';

export type SourcePreferencesState = {
  preferences: SourcePreferences;
  choose: (dataType: WeatherDataType, providerId: string | null) => Promise<void>;
};

export const SourcePreferencesContext = createContext<SourcePreferencesState | null>(null);
