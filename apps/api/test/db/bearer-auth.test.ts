import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { client } from '../../src/db/index.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';
import { resetDb } from '../helpers/reset-db.ts';
import { confirmEmail } from '../helpers/session.ts';

const app = buildTestApp();

const credentials = { email: 'mobile@example.com', password: 'a-long-password' };

const signUp = () =>
  app.inject({ method: 'POST', url: '/api/auth/sign-up/email', payload: { ...credentials, name: 'Mobile' } });

const signIn = () => app.inject({ method: 'POST', url: '/api/auth/sign-in/email', payload: credentials });

function headerText(value: string | string[] | number | undefined) {
  return Array.isArray(value) ? (value[0] ?? '') : String(value ?? '');
}

async function signInVerified() {
  await signUp();
  await confirmEmail(app, credentials.email);
  return headerText((await signIn()).headers['set-auth-token']);
}

const listWith = (authorization: string) =>
  app.inject({ method: 'GET', url: '/api/me/locations', headers: { authorization } });

beforeEach(resetDb);

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('bearer authentication', () => {
  it('sign-up returns no session token before the email is verified', async () => {
    const response = await signUp();

    expect(response.statusCode).toBe(200);
    expect(headerText(response.headers['set-auth-token'])).toBe('');
  });

  it('sign-in before verification is refused with 403 and no token', async () => {
    await signUp();

    const response = await signIn();

    expect(response.statusCode).toBe(403);
    expect(response.json().code).toBe('EMAIL_NOT_VERIFIED');
    expect(headerText(response.headers['set-auth-token'])).toBe('');
  });

  it('sign-in without an Origin header returns a token once the email is verified', async () => {
    expect(await signInVerified()).not.toBe('');
  });

  it('a bearer token from sign-in authenticates the favorites routes', async () => {
    const response = await listWith(`Bearer ${await signInVerified()}`);

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ locations: [] });
  });

  it('a bearer token that was never issued is rejected with 401', async () => {
    expect((await listWith('Bearer not-a-real-token')).statusCode).toBe(401);
  });

  it('a bearer token stops working after sign-out', async () => {
    const token = await signInVerified();
    await app.inject({
      method: 'POST',
      url: '/api/auth/sign-out',
      payload: {},
      headers: { authorization: `Bearer ${token}` },
    });

    expect((await listWith(`Bearer ${token}`)).statusCode).toBe(401);
  });
});
