import { describe, expect, it } from 'vitest';
import type { KeyValueStorage } from '../features/location/selected-place.ts';
import { createServerUrlStore, serverUrlKey } from './server-url-store.ts';

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const entries = new Map(Object.entries(initial));
  return {
    getItem: async (key) => entries.get(key) ?? null,
    setItem: async (key, value) => {
      entries.set(key, value);
    },
    removeItem: async (key) => {
      entries.delete(key);
    },
  };
}

describe('createServerUrlStore', () => {
  it('loads nothing before a server was chosen', async () => {
    expect(await createServerUrlStore(memoryStorage()).load()).toBeNull();
  });

  it('loads the server it remembered', async () => {
    const store = createServerUrlStore(memoryStorage());
    await store.remember('https://zenith.example', 'http://localhost:8080');
    expect(await store.load()).toBe('https://zenith.example');
  });

  it('ignores a stored value that is no longer a server origin', async () => {
    const store = createServerUrlStore(memoryStorage({ [serverUrlKey]: 'garbage' }));
    expect(await store.load()).toBeNull();
  });

  it('forgets the stored server when the default is chosen again, so a new default applies later', async () => {
    const store = createServerUrlStore(memoryStorage());
    await store.remember('https://zenith.example', 'http://localhost:8080');
    await store.remember('http://localhost:8080', 'http://localhost:8080');
    expect(await store.load()).toBeNull();
  });
});
