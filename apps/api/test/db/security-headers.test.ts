import { afterAll, describe, expect, it } from 'vitest';
import { client } from '../../src/db/index.ts';
import { securityHeaders } from '../../src/lib/security-headers.ts';
import { buildTestApp } from '../helpers/build-test-app.ts';

const app = buildTestApp();

app.get('/test/failing-route', async () => {
  throw new Error('boom');
});

afterAll(async () => {
  await app.close();
  await client.end();
});

describe('security headers', () => {
  it.each([
    ['a successful reply', '/ping', 200],
    ['an unknown route', '/missing', 404],
    ['a failing route', '/test/failing-route', 500],
    ['an auth route', '/api/auth/get-session', 200],
  ])('are sent on %s', async (_case, url, status) => {
    const response = await app.inject({ method: 'GET', url });

    expect(response.statusCode).toBe(status);
    expect(response.headers).toMatchObject(securityHeaders);
  });
});
