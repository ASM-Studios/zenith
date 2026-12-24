import { expect, test, vi } from 'vitest';
import { createApiClient, type Fetch } from '../../api/client.ts';
import { createDeviceRemote } from './device-remote.ts';

const token = 'ExponentPushToken[abc]';

function setup(response: Response) {
  const fetch = vi.fn<Fetch>(async () => response);
  return { fetch, remote: createDeviceRemote(createApiClient({ getBaseUrl: () => '', fetch }), 'ios') };
}

test('registers the token with the platform of the device', async () => {
  const { fetch, remote } = setup(Response.json({ device: {} }));

  await remote.register(token);
  expect(fetch.mock.calls[0]?.[0]).toBe('/api/me/notification-devices');
  expect(fetch.mock.calls[0]?.[1]).toMatchObject({ method: 'POST', body: JSON.stringify({ token, platform: 'ios' }) });
});

test('removes the encoded token', async () => {
  const { fetch, remote } = setup(new Response(null, { status: 204 }));

  await remote.remove(token);
  expect(fetch.mock.calls[0]?.[0]).toBe('/api/me/notification-devices/ExponentPushToken%5Babc%5D');
  expect(fetch.mock.calls[0]?.[1].method).toBe('DELETE');
});

test('a token the server does not know counts as removed', async () => {
  await expect(setup(new Response('', { status: 404 })).remote.remove(token)).resolves.toBeUndefined();
});

test('a failed removal rejects without the token in the error', async () => {
  const failure = await setup(new Response('', { status: 500 }))
    .remote.remove(token)
    .catch((error: unknown) => error);

  expect(failure).toBeInstanceOf(Error);
  expect(JSON.stringify(failure) + String(failure)).not.toContain('abc');
});
