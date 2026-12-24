import { expect, it } from 'vitest';
import { createFavoritesStore } from '../features/favorites/favorites-store.ts';
import { memoryStorage } from '../features/location/memory-key-value-storage.fake.ts';
import { createSelectedPlaceStore } from '../features/location/selected-place.ts';
import { sampleFavorites, samplePlace, saveSampleState } from './sample-state.ts';

it('saves a place and favorites that the app reads back at launch', async () => {
  const storage = memoryStorage();
  await saveSampleState(storage);
  expect(await createSelectedPlaceStore(storage).load()).toEqual(samplePlace);
  expect(await createFavoritesStore(storage).load()).toEqual(sampleFavorites);
});
