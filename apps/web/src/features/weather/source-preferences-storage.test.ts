import { afterEach, describe, expect, test, vi } from 'vitest';
import {
  readStoredSourcePreferences,
  sourcePreferencesStorageKey,
  writeStoredSourcePreferences,
} from './source-preferences-storage.ts';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('source preferences storage', () => {
  test('reads no choice from a value that is not JSON', () => {
    localStorage.setItem(sourcePreferencesStorageKey, '{not json');

    expect(readStoredSourcePreferences()).toEqual({});
  });

  test('ignores a full or disabled storage when saving', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });

    expect(() => writeStoredSourcePreferences({ hourly: 'met-norway' })).not.toThrow();
  });
});
