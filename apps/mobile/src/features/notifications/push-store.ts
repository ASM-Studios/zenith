import type { SecureStorage } from '../../auth/token-store.ts';

export const pushTokenKey = 'zenith.pushToken';
export const pushWantedKey = 'zenith.pushWanted';

const wanted = 'yes';

export function createPushStore(storage: SecureStorage) {
  const read = (key: string) => storage.getItemAsync(key).catch(() => null);
  return {
    isWanted: async () => (await read(pushWantedKey)) === wanted,
    setWanted: (value: boolean) =>
      value ? storage.setItemAsync(pushWantedKey, wanted) : storage.deleteItemAsync(pushWantedKey),
    getToken: () => read(pushTokenKey),
    saveToken: (token: string) => storage.setItemAsync(pushTokenKey, token),
    clearToken: () => storage.deleteItemAsync(pushTokenKey),
  };
}

export type PushStore = ReturnType<typeof createPushStore>;
