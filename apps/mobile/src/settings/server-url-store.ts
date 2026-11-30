import type { KeyValueStorage } from '../features/location/selected-place.ts';
import { normalizeServerUrl } from './server-url.ts';

export const serverUrlKey = 'zenith.serverUrl';

export function createServerUrlStore(storage: KeyValueStorage) {
  return {
    async load(): Promise<string | null> {
      const text = await storage.getItem(serverUrlKey);
      return text === null ? null : normalizeServerUrl(text);
    },
    remember: (url: string, defaultUrl: string): Promise<void> =>
      url === defaultUrl ? storage.removeItem(serverUrlKey) : storage.setItem(serverUrlKey, url),
  };
}
