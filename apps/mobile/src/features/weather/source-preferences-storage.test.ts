import { describe, expect, it } from 'vitest';
import { createLocalSourcePreferences, sourcePreferencesStorageKey } from './source-preferences-storage.ts';
import { memoryStorage } from '../location/memory-key-value-storage.fake.ts';

describe('local source preferences', () => {
  it('reads back what it wrote', async () => {
    const local = createLocalSourcePreferences(memoryStorage());

    await local.write({ hourly: 'open-meteo' });

    await expect(local.read()).resolves.toEqual({ hourly: 'open-meteo' });
  });

  it('reads nothing from a corrupted or foreign value', async () => {
    const storage = memoryStorage();
    const local = createLocalSourcePreferences(storage);

    await storage.setItem(sourcePreferencesStorageKey, '{not json');
    await expect(local.read()).resolves.toEqual({});

    await storage.setItem(sourcePreferencesStorageKey, '{"hourly":3}');
    await expect(local.read()).resolves.toEqual({});
  });

  it('reads nothing before anything was saved, and nothing from a list', async () => {
    const storage = memoryStorage();
    const local = createLocalSourcePreferences(storage);

    await expect(local.read()).resolves.toEqual({});

    await storage.setItem(sourcePreferencesStorageKey, '["open-meteo"]');
    await expect(local.read()).resolves.toEqual({});
  });
});
