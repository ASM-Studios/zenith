import { describe, expect, it } from 'vitest';
import { deviceBody, deviceParams } from './devices.schema.ts';

describe('device schemas', () => {
  it('accepts Expo and Exponent push tokens on ios and android', () => {
    expect(deviceBody.safeParse({ token: 'ExponentPushToken[abc-123]', platform: 'ios' }).success).toBe(true);
    expect(deviceBody.safeParse({ token: 'ExpoPushToken[abc-123]', platform: 'android' }).success).toBe(true);
  });

  it('rejects a token that is not an Expo push token', () => {
    expect(deviceBody.safeParse({ token: 'abc', platform: 'ios' }).success).toBe(false);
    expect(deviceBody.safeParse({ token: 'ExpoPushToken[]', platform: 'ios' }).success).toBe(false);
    expect(deviceParams.safeParse({ token: 'abc' }).success).toBe(false);
  });

  it('rejects an unknown platform', () => {
    expect(deviceBody.safeParse({ token: 'ExpoPushToken[a]', platform: 'web' }).success).toBe(false);
  });
});
