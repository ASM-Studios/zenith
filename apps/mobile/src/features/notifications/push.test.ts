import { afterEach, expect, test, vi } from 'vitest';
import { memoryStorage } from '../../auth/memory-storage.fake.ts';
import type { Fetch } from '../../api/client.ts';

const mocked = ['react-native', 'expo', 'expo-constants', 'expo-notifications', 'expo-secure-store'];

afterEach(() => {
  vi.unstubAllGlobals();
  mocked.forEach((name) => vi.doUnmock(name));
  vi.resetModules();
});

async function load(os: string, eas: object) {
  const granted = { granted: true, canAskAgain: true, status: 'granted' };
  const setNotificationChannelAsync = vi.fn<(id: string, channel: object) => Promise<null>>(async () => null);
  vi.doMock('react-native', () => ({ Platform: { OS: os } }));
  vi.doMock('expo', () => ({ isRunningInExpoGo: () => false }));
  vi.doMock('expo-constants', () => ({ default: { expoConfig: { extra: { eas } }, easConfig: null } }));
  vi.doMock('expo-secure-store', () => memoryStorage());
  vi.doMock('expo-notifications', () => ({
    AndroidImportance: { HIGH: 6 },
    getPermissionsAsync: async () => granted,
    requestPermissionsAsync: async () => granted,
    getExpoPushTokenAsync: async () => ({ data: 'ExponentPushToken[a]' }),
    setNotificationChannelAsync,
  }));
  const fetch = vi.fn<Fetch>(async () => Response.json({ device: {} }));
  vi.stubGlobal('fetch', fetch);
  const { push } = await import('./push.ts');
  return { push, fetch, setNotificationChannelAsync };
}

test('turning on an Android build with a project id creates the channel and registers the device', async () => {
  const { push, fetch, setNotificationChannelAsync } = await load('android', { projectId: 'project' });
  await push.signIn();

  await expect(push.enable()).resolves.toBe('on');
  expect(setNotificationChannelAsync).toHaveBeenCalledWith('alerts', { name: 'Alerts', importance: 6 });
  expect(fetch.mock.calls[0]?.[1].body).toBe('{"token":"ExponentPushToken[a]","platform":"android"}');
});

test('a build without a project id is not configured for push', async () => {
  const { push, fetch } = await load('ios', {});

  await expect(push.signIn()).resolves.toBe('unconfigured');
  expect(push.canReceive).toBe(false);
  expect(fetch).not.toHaveBeenCalled();
});
