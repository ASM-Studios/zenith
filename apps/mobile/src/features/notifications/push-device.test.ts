import { describe, expect, test, vi } from 'vitest';
import { createPushDevice, type NotificationsApi, type PushOs } from './push-device.ts';

const refused = { granted: false, canAskAgain: true, status: 'denied' };

type Build = { os?: PushOs; expoGo?: boolean; projectId?: string | null };

function setup({ os = 'android', expoGo = false, projectId = 'project' }: Build = {}) {
  const calls: string[] = [];
  const notifications = {
    getPermissionsAsync: vi.fn<NotificationsApi['getPermissionsAsync']>(async () => refused),
    requestPermissionsAsync: vi.fn<NotificationsApi['requestPermissionsAsync']>(async () => {
      calls.push('request');
      return { granted: true, canAskAgain: true, status: 'granted' };
    }),
    getExpoPushTokenAsync: vi.fn<NotificationsApi['getExpoPushTokenAsync']>(async () => {
      calls.push('token');
      return { data: 'ExponentPushToken[a]' };
    }),
    setAutoServerRegistrationEnabledAsync: vi.fn<NotificationsApi['setAutoServerRegistrationEnabledAsync']>(
      async () => undefined,
    ),
    unregisterForNotificationsAsync: vi.fn<NotificationsApi['unregisterForNotificationsAsync']>(async () => undefined),
  };
  const createChannel = async () => calls.push('channel');
  return { device: createPushDevice({ notifications, createChannel, os, expoGo, projectId }), notifications, calls };
}

describe('push device', () => {
  test('is unsupported in Expo Go on Android and unconfigured without a project id', () => {
    expect(setup({ expoGo: true }).device.availability).toBe('unsupported');
    expect(setup({ projectId: null }).device.availability).toBe('unconfigured');
    expect(setup({ os: 'ios', expoGo: true }).device.availability).toBe('ready');
  });

  test.each([
    [{ granted: true, canAskAgain: true, status: 'granted' }, 'granted'],
    [{ granted: false, canAskAgain: true, status: 'undetermined' }, 'undetermined'],
    [refused, 'denied'],
    [{ granted: false, canAskAgain: false, status: 'denied' }, 'blocked'],
  ])('reads the permission %j as %s', async (answer, expected) => {
    const { device, notifications } = setup();
    notifications.getPermissionsAsync.mockResolvedValue(answer);

    await expect(device.permission()).resolves.toBe(expected);
  });

  test('creates the Android channel before asking for permission and before reading the token', async () => {
    const { device, calls } = setup();

    await expect(device.requestPermission()).resolves.toBe('granted');
    await device.expoToken();
    expect(calls).toEqual(['channel', 'request', 'channel', 'token']);
  });

  test('creates no channel on iOS', async () => {
    const { device, calls } = setup({ os: 'ios' });

    await device.requestPermission();
    expect(calls).toEqual(['request']);
  });

  test('asks Expo for the token of the project, with the changed native token when there is one', async () => {
    const { device, notifications } = setup();

    await expect(device.expoToken()).resolves.toBe('ExponentPushToken[a]');
    await device.expoToken('native');
    expect(notifications.getExpoPushTokenAsync.mock.calls).toEqual([
      [{ projectId: 'project' }],
      [{ projectId: 'project', devicePushToken: { type: 'android', data: 'native' } }],
    ]);
  });

  test('never asks Expo for a token without a project id', async () => {
    const { device, notifications } = setup({ projectId: null });

    await expect(device.expoToken()).rejects.toThrow('project id');
    expect(notifications.getExpoPushTokenAsync).not.toHaveBeenCalled();
  });

  test('silencing the device unregisters it even when Expo keeps its automatic updates', async () => {
    const { device, notifications } = setup();
    notifications.setAutoServerRegistrationEnabledAsync.mockRejectedValue(new Error('no module'));

    await device.silence();
    expect(notifications.setAutoServerRegistrationEnabledAsync).toHaveBeenCalledWith(false);
    expect(notifications.unregisterForNotificationsAsync).toHaveBeenCalled();
  });
});
