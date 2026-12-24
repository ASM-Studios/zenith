import { expect, test } from 'vitest';
import { pushText } from './push-text.ts';

test('a build without push offers no action', () => {
  expect(pushText('unconfigured').message).toContain('not configured on this build');
  expect([pushText('unconfigured').action, pushText('unsupported').action, pushText(null).action]).toEqual([
    undefined,
    undefined,
    undefined,
  ]);
});

test('a permanent refusal leads to the phone settings and a simple one asks again', () => {
  expect(pushText('blocked').action?.kind).toBe('settings');
  expect(pushText('denied').action?.kind).toBe('enable');
});

test('a failure repeats what failed', () => {
  expect(pushText('registerFailed').action?.kind).toBe('enable');
  expect(pushText('removeFailed').action?.kind).toBe('disable');
});

test('a failed registration can also be turned off', () => {
  expect(pushText('registerFailed').alternative?.kind).toBe('disable');
});
