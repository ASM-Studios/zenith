import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { client, db } from '../../src/db/index.ts';
import { notificationDevice, user } from '../../src/db/schema/index.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { resetDb } from '../helpers/reset-db.ts';
import { signUpWithCookie } from '../helpers/session.ts';

const app = buildTestApp();

const url = '/api/me/notification-devices';
const token = 'ExponentPushToken[abc-123]';

const register = (cookie: string, payload: object) => app.inject({ method: 'POST', url, headers: { cookie }, payload });
const remove = (cookie: string, value: string) =>
  app.inject({ method: 'DELETE', url: `${url}/${encodeURIComponent(value)}`, headers: { cookie } });
const list = async (cookie: string) =>
  (await app.inject({ method: 'GET', url, headers: { cookie } })).json<{ devices: { expoPushToken: string }[] }>()
    .devices;

beforeEach(resetDb);

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('notification devices routes', () => {
  it('rejects anonymous requests with 401', async () => {
    expect((await app.inject({ method: 'GET', url })).statusCode).toBe(401);
    expect((await app.inject({ method: 'POST', url, payload: { token, platform: 'ios' } })).statusCode).toBe(401);
    expect((await app.inject({ method: 'DELETE', url: `${url}/${encodeURIComponent(token)}` })).statusCode).toBe(401);
  });

  it('registers a device and lists it', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');

    const response = await register(cookie, { token, platform: 'ios' });

    expect(response.statusCode).toBe(200);
    expect(response.json().device).toMatchObject({ expoPushToken: token, platform: 'ios' });
    expect(await list(cookie)).toHaveLength(1);
  });

  it('does not duplicate a token registered twice and updates its platform', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');

    await register(cookie, { token, platform: 'ios' });
    await register(cookie, { token, platform: 'android' });

    const devices = await list(cookie);
    expect(devices).toHaveLength(1);
    expect(devices[0]).toMatchObject({ platform: 'android' });
  });

  it('moves a token to the account that registers it last', async () => {
    const ada = await signUpWithCookie(app, 'ada@example.com');
    const bob = await signUpWithCookie(app, 'bob@example.com');

    await register(ada, { token, platform: 'ios' });
    await register(bob, { token, platform: 'ios' });

    expect(await list(ada)).toHaveLength(0);
    expect((await list(bob)).map((device) => device.expoPushToken)).toEqual([token]);
    expect(await db.select().from(notificationDevice)).toHaveLength(1);
  });

  it('rejects a malformed token or platform with 400 and stores nothing', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');

    const badToken = await register(cookie, { token: 'abc', platform: 'ios' });
    const badPlatform = await register(cookie, { token, platform: 'web' });

    expect(badToken.statusCode).toBe(400);
    expect(badToken.json().error).toBe('invalid_body');
    expect(badPlatform.statusCode).toBe(400);
    expect(await list(cookie)).toHaveLength(0);
  });

  it('deletes its own device and answers 404 for an unknown or malformed token', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    await register(cookie, { token, platform: 'ios' });

    expect((await remove(cookie, token)).statusCode).toBe(204);
    expect((await remove(cookie, token)).statusCode).toBe(404);
    expect((await remove(cookie, 'abc')).statusCode).toBe(404);
    expect(await list(cookie)).toHaveLength(0);
  });

  it("does not let a user delete another user's device", async () => {
    const ada = await signUpWithCookie(app, 'ada@example.com');
    const bob = await signUpWithCookie(app, 'bob@example.com');
    await register(ada, { token, platform: 'ios' });

    expect((await remove(bob, token)).statusCode).toBe(404);
    expect(await list(ada)).toHaveLength(1);
  });

  it('removes the devices of a deleted user', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    await register(cookie, { token, platform: 'ios' });

    await db.delete(user);

    expect(await db.select().from(notificationDevice)).toHaveLength(0);
  });

  it('includes the devices in the account export', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    await register(cookie, { token, platform: 'android' });

    const response = await app.inject({ method: 'GET', url: '/api/me/export', headers: { cookie } });

    expect(response.json().notificationDevices).toEqual([
      { expoPushToken: token, platform: 'android', createdAt: expect.any(String) },
    ]);
  });
});
