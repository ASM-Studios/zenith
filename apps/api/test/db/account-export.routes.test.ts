import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { client, db } from '../../src/db/index.ts';
import { account, session } from '../../src/db/schema/index.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { resetDb } from '../helpers/reset-db.ts';
import { signUpWithCookie } from '../helpers/session.ts';

const app = buildTestApp();
const paris = { name: 'Paris', latitude: 48.85, longitude: 2.35 };
const abisko = { name: 'Abisko', latitude: 68.35, longitude: 18.83 };

const exportAccount = (cookie?: string) =>
  app.inject({ method: 'GET', url: '/api/me/export', headers: cookie ? { cookie } : {} });

async function signUpWithData(email: string, place: typeof paris, weather: string) {
  const cookie = await signUpWithCookie(app, email);
  await app.inject({ method: 'POST', url: '/api/me/locations', headers: { cookie }, payload: { locations: [place] } });
  await app.inject({
    method: 'PUT',
    url: '/api/me/preferences',
    headers: { cookie },
    payload: { sourcePreferences: { weather } },
  });
  return cookie;
}

beforeEach(resetDb);

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('account export', () => {
  it('refuses an anonymous request', async () => {
    const response = await exportAccount();

    expect(response.statusCode).toBe(401);
  });

  it('returns the profile, sessions, sign-in methods, locations and preferences as an attachment', async () => {
    const cookie = await signUpWithData('ada@example.com', paris, 'metno');

    const response = await exportAccount(cookie);
    const body = response.json();

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-disposition']).toBe('attachment; filename="zenith-account.json"');
    expect(response.headers['cache-control']).toBe('no-store');
    expect(body.profile).toMatchObject({ email: 'ada@example.com', name: 'Test', emailVerified: true });
    expect(body.sessions).toHaveLength(1);
    expect(body.signInMethods).toEqual([expect.objectContaining({ providerId: 'credential' })]);
    expect(body.locations).toEqual([expect.objectContaining(paris)]);
    expect(body.preferences.sourcePreferences).toEqual({ weather: 'metno' });
  });

  it('returns empty preferences for an account that never saved any', async () => {
    const cookie = await signUpWithCookie(app, 'ada@example.com');

    const body = (await exportAccount(cookie)).json();

    expect(body.locations).toEqual([]);
    expect(body.preferences).toEqual({ sourcePreferences: {}, updatedAt: null });
  });

  it('holds only the data of the requesting user', async () => {
    const cookie = await signUpWithData('ada@example.com', paris, 'metno');
    await signUpWithData('grace@example.com', abisko, 'open-meteo');

    const body = (await exportAccount(cookie)).json();

    expect(JSON.stringify(body)).not.toContain('grace@example.com');
    expect(body.locations).toEqual([expect.objectContaining(paris)]);
    expect(body.sessions).toHaveLength(1);
  });

  it('never exposes the password hash or the session token', async () => {
    const cookie = await signUpWithData('ada@example.com', paris, 'metno');
    const [credential] = await db.select().from(account).where(eq(account.providerId, 'credential'));
    const [current] = await db.select().from(session);

    const text = (await exportAccount(cookie)).body;

    expect(credential?.password).toBeTruthy();
    expect(text).not.toContain(credential?.password ?? 'missing');
    expect(text).not.toContain(current?.token ?? 'missing');
    expect(text).not.toMatch(/password|token/i);
  });
});
