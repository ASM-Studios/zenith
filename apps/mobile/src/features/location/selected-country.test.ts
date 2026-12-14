import { describe, expect, test } from 'vitest';
import { memoryStorage } from './memory-key-value-storage.fake.ts';
import type { KeyValueStorage } from './selected-place.ts';
import { allCountriesValue, createSelectedCountryStore, selectedCountryKey } from './selected-country.ts';

describe('createSelectedCountryStore', () => {
  test('load returns the stored country code', async () => {
    const store = createSelectedCountryStore(memoryStorage({ [selectedCountryKey]: 'SE' }));

    await expect(store.load()).resolves.toBe('SE');
  });

  test('load searches every country when nothing is stored', async () => {
    await expect(createSelectedCountryStore(memoryStorage()).load()).resolves.toBeNull();
  });

  test('load searches every country when the stored value is not a country code', async () => {
    const store = createSelectedCountryStore(memoryStorage({ [selectedCountryKey]: 'nowhere' }));

    await expect(store.load()).resolves.toBeNull();
  });

  test('load searches every country when the storage throws', async () => {
    const storage: KeyValueStorage = {
      ...memoryStorage(),
      async getItem() {
        throw new Error('storage unavailable');
      },
    };

    await expect(createSelectedCountryStore(storage).load()).resolves.toBeNull();
  });

  test('a saved country is restored by load', async () => {
    const store = createSelectedCountryStore(memoryStorage());

    await store.save('SE');

    await expect(store.load()).resolves.toBe('SE');
  });

  test('choosing all countries replaces a saved country', async () => {
    const storage = memoryStorage({ [selectedCountryKey]: 'SE' });
    const store = createSelectedCountryStore(storage);

    await store.save(null);

    await expect(store.load()).resolves.toBeNull();
    await expect(storage.getItem(selectedCountryKey)).resolves.toBe(allCountriesValue);
  });
});
