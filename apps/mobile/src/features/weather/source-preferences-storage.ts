import type { KeyValueStorage } from '@zenith/cache';
import { isSourcePreferences, type SourcePreferences } from './source-preferences.ts';

export const sourcePreferencesStorageKey = 'zenith.sourcePreferences';

export function createLocalSourcePreferences(storage: KeyValueStorage) {
  return {
    async read(): Promise<SourcePreferences> {
      try {
        const parsed: unknown = JSON.parse((await storage.getItem(sourcePreferencesStorageKey)) ?? '{}');
        return isSourcePreferences(parsed) ? parsed : {};
      } catch {
        return {};
      }
    },
    async write(preferences: SourcePreferences): Promise<void> {
      await storage.setItem(sourcePreferencesStorageKey, JSON.stringify(preferences));
    },
  };
}
