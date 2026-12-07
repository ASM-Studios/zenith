import { describe, expect, test } from 'vitest';
import { memoryStorage } from './memory-key-value-storage.fake.ts';
import type { KeyValueStorage } from './selected-place.ts';
import { createSelectedCountryStore, selectedCountryKey } from './selected-country.ts';

describe('createSelectedCountryStore', () => {
  test('load returns the stored country code', async () => {
    const store = createSelectedCountryStore(memoryStorage({ [selectedCountryKey]: 'SE' }), 'fr-FR');

    await expect(store.load()).resolves.toBe('SE');
  });

  test('load falls back to the locale country when nothing is stored', async () => {
    const store = createSelectedCountryStore(memoryStorage(), 'en-GB');

    await expect(store.load()).resolves.toBe('GB');
  });

  test('load falls back to the locale country when the stored value is not a country code', async () => {
    const store = createSelectedCountryStore(memoryStorage({ [selectedCountryKey]: 'nowhere' }), 'en-GB');

    await expect(store.load()).resolves.toBe('GB');
  });

  test('load falls back to the locale country when the storage throws', async () => {
    const storage: KeyValueStorage = {
      ...memoryStorage(),
      async getItem() {
        throw new Error('storage unavailable');
      },
    };

    await expect(createSelectedCountryStore(storage, 'en-GB').load()).resolves.toBe('GB');
  });

  test('a saved country is restored by load', async () => {
    const store = createSelectedCountryStore(memoryStorage(), 'en-GB');

    await store.save('SE');

    await expect(store.load()).resolves.toBe('SE');
  });
});
