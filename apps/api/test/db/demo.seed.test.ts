import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { client, db } from '../../src/db/index.ts';
import { account, location, notificationRule, user, userPreference } from '../../src/db/schema/index.ts';
import { ConfigError } from '../../src/lib/env.ts';
import { demoAccount } from '../../src/modules/demo/demo.data.ts';
import { seedDemo } from '../../src/modules/demo/demo.seed.ts';
import type * as RulesRepository from '../../src/modules/notifications/rules.repository.ts';
import { createRule } from '../../src/modules/notifications/rules.repository.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { outbox } from '../helpers/outbox.ts';
import { resetDb } from '../helpers/reset-db.ts';
import { cookiesOf, signUpWithCookie } from '../helpers/session.ts';

vi.mock('../../src/modules/notifications/rules.repository.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof RulesRepository>();
  return { ...actual, createRule: vi.fn<typeof RulesRepository.createRule>(actual.createRule) };
});

const app = buildTestApp();
const env = { DEMO_PASSWORD: 'demo-test-password' };

const signIn = (password: string) =>
  app.inject({
    method: 'POST',
    url: '/api/auth/sign-in/email',
    payload: { email: demoAccount.email, password },
    headers: { origin: 'http://localhost:3000' },
  });

async function storedRows() {
  return {
    users: await db.select().from(user),
    accounts: await db.select().from(account),
    locations: await db.select().from(location).orderBy(location.id),
    preferences: await db.select().from(userPreference),
    rules: await db.select().from(notificationRule).orderBy(notificationRule.id),
  };
}

beforeEach(resetDb);

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('demo seed', () => {
  it('the first run creates an account that signs in and sees the sample data', async () => {
    expect(await seedDemo(env)).toBe('created');

    expect(outbox).toHaveLength(0);
    const signedIn = await signIn(env.DEMO_PASSWORD);
    expect(signedIn.statusCode).toBe(200);
    const headers = { cookie: cookiesOf(signedIn) };
    const read = async (url: string) => (await app.inject({ method: 'GET', url, headers })).json();
    const { locations } = await read('/api/me/locations');
    expect(locations.map(({ name }: { name: string }) => name).toSorted()).toEqual(['Paris', 'Reykjavik', 'Tromsø']);
    expect(await read('/api/me/preferences')).toEqual({ sourcePreferences: { weather: 'met-norway' } });
    const { rules } = await read('/api/me/notification-rules');
    expect(rules.map(({ kind }: { kind: string }) => kind).toSorted()).toEqual([
      'indicator_at_least',
      'kp_at_least',
      'warning_at_least',
    ]);
  });

  it('a second run changes nothing, even with another password', async () => {
    await seedDemo(env);
    const before = await storedRows();

    expect(await seedDemo({ DEMO_PASSWORD: 'another-password' })).toBe('exists');

    expect(await storedRows()).toEqual(before);
    expect((await signIn(env.DEMO_PASSWORD)).statusCode).toBe(200);
  });

  it('an account already using the demo email is left untouched', async () => {
    await signUpWithCookie(app, demoAccount.email);
    const before = await storedRows();

    expect(await seedDemo(env)).toBe('exists');

    expect(await storedRows()).toEqual(before);
    expect((await signIn(env.DEMO_PASSWORD)).statusCode).toBe(401);
  });

  it.each([undefined, '', 'short'])('a password of %j is refused and nothing is written', async (password) => {
    await expect(seedDemo({ DEMO_PASSWORD: password })).rejects.toThrow(ConfigError);

    expect(await db.select().from(user)).toHaveLength(0);
  });

  it('a failure while seeding removes the new account so the next run completes it', async () => {
    vi.mocked(createRule).mockResolvedValueOnce({ status: 'limit_reached' });

    await expect(seedDemo(env)).rejects.toThrow('limit_reached');

    const { users, accounts, locations, preferences } = await storedRows();
    expect([...users, ...accounts, ...locations, ...preferences]).toHaveLength(0);
    expect(await seedDemo(env)).toBe('created');
  });
});
