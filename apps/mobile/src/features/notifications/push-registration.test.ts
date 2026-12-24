import { afterEach, describe, expect, test, vi } from 'vitest';
import { memoryStorage } from '../../auth/memory-storage.fake.ts';
import type { PushDevice, PushPermission } from './push-device.ts';
import { createPushRegistration, signOutLimitMs } from './push-registration.ts';
import { createPushStore, pushTokenKey, pushWantedKey } from './push-store.ts';

afterEach(() => {
  vi.useRealTimers();
});

const wanted = { [pushWantedKey]: 'yes' };
const registered = { ...wanted, [pushTokenKey]: 'first' };

function setup({
  stored = {},
  permission = 'granted',
  availability = 'ready',
}: {
  stored?: Record<string, string>;
  permission?: PushPermission;
  availability?: PushDevice['availability'];
} = {}) {
  const storage = memoryStorage(stored);
  const device = {
    availability,
    permission: vi.fn<PushDevice['permission']>(async () => permission),
    requestPermission: vi.fn<PushDevice['requestPermission']>(async () => permission),
    expoToken: vi.fn<PushDevice['expoToken']>(async () => 'first'),
    silence: vi.fn<PushDevice['silence']>(async () => undefined),
  };
  const remote = {
    register: vi.fn<(token: string) => Promise<void>>(async () => undefined),
    remove: vi.fn<(token: string) => Promise<void>>(async () => undefined),
  };
  const push = createPushRegistration({ device, remote, store: createPushStore(storage) });
  return { push, device, remote, storage };
}

describe('at sign-in', () => {
  test('nothing is asked or sent before the user turns notifications on', async () => {
    const { push, device, remote } = setup();

    await expect(push.signIn()).resolves.toBe('off');
    expect(device.requestPermission).not.toHaveBeenCalled();
    expect(device.expoToken).not.toHaveBeenCalled();
    expect(remote.register).not.toHaveBeenCalled();
  });

  test('a device that was turned on registers again without a prompt', async () => {
    const { push, device, remote } = setup({ stored: wanted });

    await expect(push.signIn()).resolves.toBe('on');
    expect(remote.register).toHaveBeenCalledWith('first');
    expect(device.requestPermission).not.toHaveBeenCalled();
  });

  test.each(['unconfigured', 'unsupported'] as const)('a build that is %s says so', async (availability) => {
    const { push, device } = setup({ stored: wanted, availability });

    await expect(push.signIn()).resolves.toBe(availability);
    await expect(push.enable()).resolves.toBe(availability);
    expect(push.canReceive).toBe(false);
    expect(device.requestPermission).not.toHaveBeenCalled();
  });

  test('a token left by a failed opt-out is removed', async () => {
    const { push, remote, storage } = setup({ stored: { [pushTokenKey]: 'first' } });

    await expect(push.signIn()).resolves.toBe('off');
    expect(remote.remove).toHaveBeenCalledWith('first');
    expect(storage.entries.has(pushTokenKey)).toBe(false);
  });

  test('a choice kept by a reinstalled app waits for the user when the permission is gone', async () => {
    const { push, device } = setup({ stored: wanted, permission: 'undetermined' });

    await expect(push.signIn()).resolves.toBe('off');
    expect(device.requestPermission).not.toHaveBeenCalled();
    expect(device.expoToken).not.toHaveBeenCalled();
  });

  test('a failure to reach Expo or the server is reported', async () => {
    const { push, device, remote } = setup({ stored: wanted });
    device.expoToken.mockRejectedValueOnce(new Error('offline'));
    remote.register.mockRejectedValueOnce(new Error('offline'));

    await expect(push.signIn()).resolves.toBe('registerFailed');
    await expect(push.recheck()).resolves.toBe('registerFailed');
    await expect(push.recheck()).resolves.toBe('on');
  });
});

describe('turning notifications on and off', () => {
  test('turning on asks for permission, registers and keeps the choice', async () => {
    const { push, remote, storage } = setup();
    await push.signIn();

    await expect(push.enable()).resolves.toBe('on');
    expect(remote.register).toHaveBeenCalledWith('first');
    expect(Object.fromEntries(storage.entries)).toEqual(registered);
  });

  test.each(['denied', 'blocked'] as const)('a %s permission registers nothing', async (permission) => {
    const { push, device } = setup({ permission });
    await push.signIn();

    await expect(push.enable()).resolves.toBe(permission);
    expect(device.expoToken).not.toHaveBeenCalled();
  });

  test('a permission granted later in the phone settings registers the device', async () => {
    const { push, device } = setup({ permission: 'blocked' });
    await push.signIn();
    await push.enable();
    device.permission.mockResolvedValue('granted');

    await expect(push.recheck()).resolves.toBe('on');
  });

  test('a permission withdrawn in the phone settings removes the device', async () => {
    const { push, device, remote } = setup({ stored: registered });
    await push.signIn();
    device.permission.mockResolvedValue('blocked');

    await expect(push.recheck()).resolves.toBe('blocked');
    expect(remote.remove).toHaveBeenCalledWith('first');
  });

  test('coming back with nothing changed sends nothing', async () => {
    const { push, remote } = setup({ stored: registered });
    await push.signIn();

    await expect(push.recheck()).resolves.toBe('on');
    expect(remote.register).toHaveBeenCalledTimes(1);
  });

  test('turning off removes the device and forgets the choice', async () => {
    const { push, remote, storage } = setup({ stored: registered });
    await push.signIn();

    await expect(push.disable()).resolves.toBe('off');
    expect(remote.remove).toHaveBeenCalledWith('first');
    expect(storage.entries.size).toBe(0);
  });

  test('a device that failed to register again can still be turned off', async () => {
    const { push, device, remote } = setup({ stored: registered });
    device.expoToken.mockRejectedValue(new Error('offline'));

    await expect(push.signIn()).resolves.toBe('registerFailed');
    await expect(push.disable()).resolves.toBe('off');
    expect(remote.remove).toHaveBeenCalledWith('first');
  });

  test('turning off without the server silences the phone and keeps the token for a retry', async () => {
    const { push, device, remote, storage } = setup({ stored: registered });
    await push.signIn();
    remote.remove.mockRejectedValueOnce(new Error('offline'));

    await expect(push.disable()).resolves.toBe('removeFailed');
    expect(device.silence).toHaveBeenCalled();
    expect(storage.entries.get(pushTokenKey)).toBe('first');
    await expect(push.recheck()).resolves.toBe('off');
    expect(storage.entries.has(pushTokenKey)).toBe(false);
  });
});

test('a changed token replaces the old one on the server', async () => {
  const { push, device, remote, storage } = setup({ stored: registered });
  await push.signIn();
  device.expoToken.mockResolvedValue('second');

  await expect(push.tokenChanged('native')).resolves.toBe('on');
  expect(device.expoToken).toHaveBeenLastCalledWith('native');
  expect(remote.remove).toHaveBeenCalledWith('first');
  expect(remote.register).toHaveBeenLastCalledWith('second');
  expect(storage.entries.get(pushTokenKey)).toBe('second');
});

test('a changed token is registered even when the old one cannot be removed', async () => {
  const { push, device, remote } = setup({ stored: registered });
  await push.signIn();
  device.expoToken.mockResolvedValue('second');
  remote.remove.mockRejectedValue(new Error('offline'));

  await expect(push.tokenChanged('native')).resolves.toBe('on');
  expect(remote.register).toHaveBeenLastCalledWith('second');
});

test('a phone that cannot store the choice reports a failed opt-out', async () => {
  const { push, storage } = setup({ stored: registered });
  await push.signIn();
  storage.deleteItemAsync = async () => {
    throw new Error('locked');
  };

  await expect(push.disable()).resolves.toBe('removeFailed');
});

describe('at sign-out', () => {
  test('the device is removed and the choice is kept for the next sign-in', async () => {
    const { push, remote, storage } = setup({ stored: registered });
    await push.signIn();

    await push.signOut();
    expect(remote.remove).toHaveBeenCalledWith('first');
    expect(Object.fromEntries(storage.entries)).toEqual(wanted);
  });

  test('a server that refuses does not block it and the phone is silenced', async () => {
    const { push, device, remote } = setup({ stored: registered });
    await push.signIn();
    remote.remove.mockRejectedValue(new Error('offline'));
    device.silence.mockRejectedValue(new Error('no module'));

    await expect(push.signOut()).resolves.toBeUndefined();
    expect(device.silence).toHaveBeenCalled();
  });

  test('a server that never answers holds it for the time limit only', async () => {
    const { push, remote } = setup({ stored: registered });
    await push.signIn();
    vi.useFakeTimers();
    remote.remove.mockReturnValue(new Promise(() => undefined));

    const signOut = push.signOut();
    await vi.advanceTimersByTimeAsync(signOutLimitMs);
    await expect(signOut).resolves.toBeUndefined();
  });

  test('a registration still running then is abandoned, as is a later token change', async () => {
    const { push, device, remote } = setup({ stored: wanted });
    const answer = Promise.withResolvers<string>();
    device.expoToken.mockReturnValueOnce(answer.promise);
    const signIn = push.signIn();
    await vi.waitFor(() => expect(device.expoToken).toHaveBeenCalled());

    const signOut = push.signOut();
    answer.resolve('first');
    await expect(signIn).resolves.toBe('off');
    await signOut;
    await expect(push.tokenChanged('native')).resolves.toBe('off');
    expect(remote.register).not.toHaveBeenCalled();
  });
});
