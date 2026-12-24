import { http, passthrough } from 'msw';
import { afterEach, beforeEach, expect, test } from 'vitest';
import { server as mockServer } from '../../../test/msw-server.ts';
import { startStubServer, type StubServer } from '../scripts/stub-server.ts';

let stub: StubServer;

beforeEach(async () => {
  stub = await startStubServer();
  mockServer.use(http.all(`${stub.url}/*`, () => passthrough()));
});

afterEach(() => stub.close());

test('answers a known route with the response shared with the web tests', async () => {
  const response = await fetch(`${stub.url}/api/space-weather/kp?unused=1`);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: 'fresh', data: { current: { kp: 4.33 } } });
  expect(stub.unknownRequests).toEqual([]);
});

test('answers a signed-out session with null and does not count it as unknown', async () => {
  const response = await fetch(`${stub.url}/api/auth/get-session`);
  expect(response.status).toBe(200);
  expect(await response.json()).toBeNull();
  expect(stub.unknownRequests).toEqual([]);
});

test('answers an unknown route or method with an error and records it', async () => {
  const unknownRoute = await fetch(`${stub.url}/api/nothing?x=1`);
  const unknownMethod = await fetch(`${stub.url}/api/me/locations`, { method: 'POST' });
  expect([unknownRoute.status, unknownMethod.status]).toEqual([501, 501]);
  expect(stub.unknownRequests).toEqual(['GET /api/nothing?x=1', 'POST /api/me/locations']);
});
