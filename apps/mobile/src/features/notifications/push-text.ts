import type { PushStatus } from './push-registration.ts';

export type PushAction = 'enable' | 'disable' | 'settings';

type PushChoice = { label: string; kind: PushAction };

type PushText = { message: string; action?: PushChoice; alternative?: PushChoice };

const turnOff: PushChoice = { label: 'Turn off notifications', kind: 'disable' };

const texts: Record<PushStatus, PushText> = {
  unconfigured: {
    message: 'Push notifications are not configured on this build. You can still edit your rules.',
  },
  unsupported: {
    message: 'Expo Go cannot receive push notifications on Android. You can still edit your rules.',
  },
  off: {
    message:
      'Notifications are off on this device. Turn them on to be alerted when one of your rules is met. Your phone asks for your permission, then its push address is kept on your Zenith server until you turn them off or sign out.',
    action: { label: 'Turn on notifications', kind: 'enable' },
  },
  denied: {
    message: 'Your phone does not allow Zenith to notify you yet.',
    action: { label: 'Ask again', kind: 'enable' },
  },
  blocked: {
    message: 'Notifications are blocked for Zenith. Allow them in the phone settings, then come back here.',
    action: { label: 'Open phone settings', kind: 'settings' },
  },
  on: {
    message: 'Notifications are on for this device.',
    action: turnOff,
  },
  registerFailed: {
    message: 'This device could not be registered for notifications. Check your connection and try again.',
    action: { label: 'Try again', kind: 'enable' },
    alternative: turnOff,
  },
  removeFailed: {
    message: 'This device could not be removed from the server. Check your connection and try again.',
    action: { label: 'Try again', kind: 'disable' },
  },
};

const checking: PushText = { message: 'Checking the notifications of this device' };

export function pushText(status: PushStatus | null): PushText {
  return status === null ? checking : texts[status];
}
