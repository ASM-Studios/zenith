import type { DeviceRemote } from './device-remote.ts';
import type { PushDevice, PushPermission } from './push-device.ts';
import type { PushStore } from './push-store.ts';
import { withTimeLimit } from './time-limit.ts';

export type PushStatus =
  'unconfigured' | 'unsupported' | 'off' | 'denied' | 'blocked' | 'on' | 'registerFailed' | 'removeFailed';

export const signOutLimitMs = 5000;

const settled: ReadonlySet<PushStatus> = new Set(['unconfigured', 'unsupported', 'off']);

type PushRegistrationOptions = { device: PushDevice; remote: DeviceRemote; store: PushStore };

export function createPushRegistration({ device, remote, store }: PushRegistrationOptions) {
  let queue: Promise<unknown> = Promise.resolve();
  let signedIn = false;
  let status: PushStatus = 'off';

  function inOrder<T>(task: () => Promise<T>): Promise<T> {
    const result = queue.then(task, task);
    queue = result;
    return result;
  }

  function update(task: () => Promise<PushStatus>, failure: PushStatus): Promise<PushStatus> {
    return inOrder(async () => {
      if (device.availability !== 'ready') {
        return device.availability;
      }
      status = signedIn ? await task().catch(() => failure) : 'off';
      return status;
    });
  }

  async function release(): Promise<PushStatus> {
    try {
      const token = await store.getToken();
      if (token !== null) {
        await remote.remove(token);
        await store.clearToken();
      }
      return 'off';
    } catch {
      await device.silence().catch(() => undefined);
      return 'removeFailed';
    }
  }

  async function register(nativeToken?: string): Promise<PushStatus> {
    const previous = await store.getToken();
    const token = await device.expoToken(nativeToken);
    if (!signedIn) {
      return 'off';
    }
    await store.saveToken(token);
    if (previous !== null && previous !== token) {
      await remote.remove(previous).catch(() => undefined);
    }
    await remote.register(token);
    return 'on';
  }

  async function follow(permission: PushPermission, nativeToken?: string): Promise<PushStatus> {
    if (permission === 'granted') {
      return register(nativeToken);
    }
    await release();
    return permission === 'undetermined' ? 'off' : permission;
  }

  async function current(nativeToken?: string): Promise<PushStatus> {
    return (await store.isWanted()) ? follow(await device.permission(), nativeToken) : release();
  }

  async function isUnchanged(): Promise<boolean> {
    return settled.has(status) || (status === 'on' && (await device.permission()) === 'granted');
  }

  return {
    canReceive: device.availability === 'ready',
    signIn: () => {
      signedIn = true;
      return update(() => current(), 'registerFailed');
    },
    tokenChanged: (nativeToken: string) => update(() => current(nativeToken), 'registerFailed'),
    recheck: () => update(async () => ((await isUnchanged()) ? status : current()), 'registerFailed'),
    enable: () =>
      update(async () => {
        await store.setWanted(true);
        return follow(await device.requestPermission());
      }, 'registerFailed'),
    disable: () =>
      update(async () => {
        await store.setWanted(false);
        return release();
      }, 'removeFailed'),
    signOut: () => {
      signedIn = false;
      return withTimeLimit(inOrder(release), signOutLimitMs);
    },
  };
}
