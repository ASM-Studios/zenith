import { createFavoritesStore } from '../features/favorites/favorites-store.ts';
import type { Favorite } from '../features/favorites/favorites.ts';
import type { Place } from '../features/location/place.ts';
import { createSelectedPlaceStore, type KeyValueStorage } from '../features/location/selected-place.ts';

export const samplePlace: Place = { name: 'Pic du Midi', latitude: 42.9369, longitude: 0.1419 };

export const sampleFavorites: Favorite[] = [samplePlace, { name: 'Paris', latitude: 48.8566, longitude: 2.3522 }];

export async function saveSampleState(storage: KeyValueStorage): Promise<void> {
  await createSelectedPlaceStore(storage).save(samplePlace);
  await createFavoritesStore(storage).save(sampleFavorites);
}
