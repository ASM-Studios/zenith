import { expect, test } from 'vitest';
import { memoryStorage } from '../../auth/memory-storage.fake.ts';
import { createPushStore } from './push-store.ts';

test('remembers the choice of the user and the registered token', async () => {
  const store = createPushStore(memoryStorage());
  expect([await store.isWanted(), await store.getToken()]).toEqual([false, null]);

  await store.setWanted(true);
  await store.saveToken('token');
  expect([await store.isWanted(), await store.getToken()]).toEqual([true, 'token']);

  await store.setWanted(false);
  await store.clearToken();
  expect([await store.isWanted(), await store.getToken()]).toEqual([false, null]);
});

test('an unreadable storage counts as not wanted and without a token', async () => {
  const store = createPushStore({
    ...memoryStorage(),
    getItemAsync: async () => {
      throw new Error('locked');
    },
  });

  expect([await store.isWanted(), await store.getToken()]).toEqual([false, null]);
});
