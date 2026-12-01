import { isSourcePreferences, type SourcePreferences } from '../../api/preferences.ts';

export const sourcePreferencesStorageKey = 'zenith.sourcePreferences';

export function readStoredSourcePreferences(): SourcePreferences {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(sourcePreferencesStorageKey) ?? '{}');
    return isSourcePreferences(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function writeStoredSourcePreferences(preferences: SourcePreferences): void {
  try {
    if (Object.keys(preferences).length === 0) {
      window.localStorage.removeItem(sourcePreferencesStorageKey);
    } else {
      window.localStorage.setItem(sourcePreferencesStorageKey, JSON.stringify(preferences));
    }
  } catch {
    return;
  }
}
