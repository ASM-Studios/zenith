import { use } from 'react';
import { SourcePreferencesContext, type SourcePreferencesState } from './source-preferences-context.ts';

export function useSourcePreferences(): SourcePreferencesState {
  const preferences = use(SourcePreferencesContext);
  if (!preferences) {
    throw new Error('useSourcePreferences needs a SourcePreferencesProvider');
  }
  return preferences;
}
