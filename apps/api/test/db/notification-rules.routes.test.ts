import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { client, db } from '../../src/db/index.ts';
import { location, notificationRule, user } from '../../src/db/schema/index.ts';
import { maxRulesPerUser } from '../../src/modules/notifications/rules.schema.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { resetDb } from '../helpers/reset-db.ts';
import { signUpWithCookie } from '../helpers/session.ts';

const app = buildTestApp();

const url = '/api/me/notification-rules';
const kpRule = { kind: 'kp_at_least', threshold: 5 };

const post = (cookie: string, payload: object) => app.inject({ method: 'POST', url, headers: { cookie }, payload });
const put = (cookie: string, id: string, payload: object) =>
  app.inject({ method: 'PUT', url: `${url}/${id}`, headers: { cookie }, payload });
const remove = (cookie: string, id: string) =>
  app.inject({ method: 'DELETE', url: `${url}/${id}`, headers: { cookie } });
const list = async (cookie: string) =>
  (await app.inject({ method: 'GET', url, headers: { cookie } })).json<{ rules: { id: string }[] }>().rules;

async function saveLocation(cookie: string, name = 'Paris') {
  await app.inject({
    method: 'POST',
    url: '/api/me/locations',
    headers: { cookie },
    payload: { locations: [{ name, latitude: 48.85, longitude: 2.35 }] },
  });
  const response = await app.inject({ method: 'GET', url: '/api/me/locations', headers: { cookie } });
  return response.json<{ locations: { id: string }[] }>().locations[0].id;
}

beforeEach(resetDb);

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('notification rules routes', () => {
  it('rejects anonymous requests with 401', async () => {
    const response = await app.inject({ method: 'POST', url, payload: kpRule });

    expect(response.statusCode).toBe(401);
    expect(await db.select().from(notificationRule)).toHaveLength(0);
  });

  it('creates a Kp rule and lists it', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');

    const response = await post(cookie, kpRule);

    expect(response.statusCode).toBe(201);
    expect(response.json().rule).toMatchObject({
      kind: 'kp_at_least',
      threshold: 5,
      cooldownMinutes: 180,
      enabled: true,
    });
    expect(await list(cookie)).toHaveLength(1);
  });

  it('creates indicator and warning rules tied to a saved location', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    const locationId = await saveLocation(cookie);

    const indicator = await post(cookie, { kind: 'indicator_at_least', threshold: 70, locationId });
    const warning = await post(cookie, { kind: 'warning_at_least', minSeverity: 'severe', locationId });

    expect(indicator.statusCode).toBe(201);
    expect(warning.json().rule).toMatchObject({ minSeverity: 'severe', threshold: null, locationId });
  });

  it('rejects an invalid body with 400 and stores nothing', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');

    const response = await post(cookie, { kind: 'kp_at_least', threshold: 12 });

    expect(response.statusCode).toBe(400);
    expect(response.json().error).toBe('invalid_body');
    expect(await list(cookie)).toHaveLength(0);
  });

  it('refuses a rule on another user location and stores nothing', async () => {
    const ada = await signUpWithCookie(app, 'ada@example.com');
    const bob = await signUpWithCookie(app, 'bob@example.com');
    const adaLocation = await saveLocation(ada);

    const response = await post(bob, { kind: 'indicator_at_least', threshold: 70, locationId: adaLocation });

    expect(response.statusCode).toBe(404);
    expect(await db.select().from(notificationRule)).toHaveLength(0);
  });

  it('refuses to move a rule onto another user location', async () => {
    const ada = await signUpWithCookie(app, 'ada@example.com');
    const bob = await signUpWithCookie(app, 'bob@example.com');
    const adaLocation = await saveLocation(ada);
    const bobLocation = await saveLocation(bob, 'Lyon');
    const created = await post(bob, { kind: 'indicator_at_least', threshold: 70, locationId: bobLocation });

    const response = await put(bob, created.json().rule.id, {
      kind: 'indicator_at_least',
      threshold: 70,
      locationId: adaLocation,
    });

    expect(response.statusCode).toBe(404);
    const [stored] = await db.select().from(notificationRule);
    expect(stored.locationId).toBe(bobLocation);
  });

  it('updates a rule and can change its kind', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    const locationId = await saveLocation(cookie);
    const created = await post(cookie, kpRule);

    const response = await put(cookie, created.json().rule.id, {
      kind: 'warning_at_least',
      minSeverity: 'extreme',
      locationId,
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().rule).toMatchObject({ kind: 'warning_at_least', threshold: null, minSeverity: 'extreme' });
  });

  it('rejects an invalid update body with 400 and keeps the rule, and answers 404 for a malformed id', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    const id = (await post(cookie, kpRule)).json().rule.id;

    const invalid = await put(cookie, id, { kind: 'kp_at_least', threshold: 12 });
    const malformed = await put(cookie, 'not-a-uuid', kpRule);

    expect(invalid.statusCode).toBe(400);
    expect(invalid.json().error).toBe('invalid_body');
    expect(malformed.statusCode).toBe(404);
    expect((await list(cookie))[0]).toMatchObject({ threshold: 5 });
  });

  it("does not let a user update or delete another user's rule", async () => {
    const ada = await signUpWithCookie(app, 'ada@example.com');
    const bob = await signUpWithCookie(app, 'bob@example.com');
    const id = (await post(ada, kpRule)).json().rule.id;

    const updated = await put(bob, id, { kind: 'kp_at_least', threshold: 9 });
    const deleted = await remove(bob, id);

    expect(updated.statusCode).toBe(404);
    expect(deleted.statusCode).toBe(404);
    expect((await list(ada))[0]).toMatchObject({ threshold: 5 });
  });

  it('deletes a rule and answers 404 for an unknown or malformed id', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    const id = (await post(cookie, kpRule)).json().rule.id;

    expect((await remove(cookie, id)).statusCode).toBe(204);
    expect((await remove(cookie, id)).statusCode).toBe(404);
    expect((await remove(cookie, 'not-a-uuid')).statusCode).toBe(404);
    expect(await list(cookie)).toHaveLength(0);
  });

  it('answers 409 once the user holds the maximum number of rules', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    const [owner] = await db.select({ id: user.id }).from(user);
    await db.insert(notificationRule).values(
      Array.from({ length: maxRulesPerUser }, () => ({
        userId: owner.id,
        kind: 'kp_at_least' as const,
        threshold: 5,
      })),
    );

    const response = await post(cookie, kpRule);

    expect(response.statusCode).toBe(409);
    expect(await list(cookie)).toHaveLength(maxRulesPerUser);
  });

  it('removes the rules of a deleted location and of a deleted user', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    const locationId = await saveLocation(cookie);
    await post(cookie, { kind: 'indicator_at_least', threshold: 70, locationId });
    await post(cookie, kpRule);

    await db.delete(location).where(eq(location.id, locationId));
    expect(await list(cookie)).toHaveLength(1);

    await db.delete(user);
    expect(await db.select().from(notificationRule)).toHaveLength(0);
  });

  it('includes the rules in the account export', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');
    await post(cookie, kpRule);

    const response = await app.inject({ method: 'GET', url: '/api/me/export', headers: { cookie } });

    expect(response.json().notificationRules).toEqual([expect.objectContaining({ kind: 'kp_at_least', threshold: 5 })]);
  });
});
