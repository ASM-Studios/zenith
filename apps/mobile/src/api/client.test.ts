import { describe, expect, test, vi } from 'vitest';
import { ApiError } from './api-error.ts';
import { createApiClient, type Fetch } from './client.ts';

const asIs = (data: unknown) => data;

function parseKp(data: unknown): number {
  if (typeof data === 'object' && data !== null && 'kp' in data && typeof data.kp === 'number') {
    return data.kp;
  }
  throw new TypeError('kp must be a number');
}

function respondWith(response: Response) {
  return vi.fn<Fetch>(async () => response);
}

describe('createApiClient', () => {
  test('get prefixes the path with the base URL and returns the parsed JSON body', async () => {
    const fetch = respondWith(Response.json({ kp: 5 }));
    const client = createApiClient({ getBaseUrl: () => 'https://zenith.test', fetch });

    await expect(client.get('/api/space/kp', parseKp)).resolves.toBe(5);
    expect(fetch).toHaveBeenCalledWith('https://zenith.test/api/space/kp', {
      method: 'GET',
      credentials: 'include',
      headers: { accept: 'application/json' },
    });
  });

  test('the base URL is read on every request, so a server change applies at once', async () => {
    const fetch = vi.fn<Fetch>(async () => Response.json({ kp: 5 }));
    let server = 'https://one.test';
    const client = createApiClient({ getBaseUrl: () => server, fetch });

    await client.get('/api/space/kp', parseKp);
    server = 'https://two.test';
    await client.get('/api/space/kp', parseKp);

    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      'https://one.test/api/space/kp',
      'https://two.test/api/space/kp',
    ]);
  });

  test('post sends the body as JSON with a JSON content type', async () => {
    const fetch = respondWith(Response.json({ id: 1 }));
    const client = createApiClient({ getBaseUrl: () => '', fetch });

    await client.post('/api/favorites', { name: 'Abisko' }, asIs);
    expect(fetch).toHaveBeenCalledWith('/api/favorites', {
      method: 'POST',
      credentials: 'include',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: '{"name":"Abisko"}',
    });
  });

  test('put sends the body as JSON and returns the parsed response', async () => {
    const fetch = respondWith(Response.json({ kp: 2 }));
    const client = createApiClient({ getBaseUrl: () => '', fetch });

    await expect(client.put('/api/me/preferences', { a: 'b' }, parseKp)).resolves.toBe(2);
    expect(fetch).toHaveBeenCalledWith('/api/me/preferences', {
      method: 'PUT',
      credentials: 'include',
      headers: { accept: 'application/json', 'content-type': 'application/json' },
      body: '{"a":"b"}',
    });
  });

  test('a non-2xx response rejects with an ApiError carrying the status and body', async () => {
    const client = createApiClient({ getBaseUrl: () => '', fetch: respondWith(new Response('nope', { status: 401 })) });

    const error = await client.get('/api/me', asIs).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ method: 'GET', path: '/api/me', status: 401, body: 'nope' });
  });

  test('a body the parser rejects rejects the call with the parser error', async () => {
    const client = createApiClient({ getBaseUrl: () => '', fetch: respondWith(Response.json({ kp: 'high' })) });

    await expect(client.get('/api/space/kp', parseKp)).rejects.toThrow('kp must be a number');
  });
});

describe('createApiClient with a token', () => {
  test('requests carry the bearer token the getter returns', async () => {
    const fetch = respondWith(Response.json({ kp: 5 }));
    const client = createApiClient({ getBaseUrl: () => '', fetch, getToken: async () => 'abc' });

    await client.get('/api/me', asIs);
    expect(fetch.mock.calls[0]?.[1].headers).toEqual({ accept: 'application/json', authorization: 'Bearer abc' });
  });

  test('requests carry no authorization header while the getter returns no token', async () => {
    const fetch = respondWith(Response.json({}));
    const client = createApiClient({ getBaseUrl: () => '', fetch, getToken: async () => null });

    await client.get('/api/me', asIs);
    expect(fetch.mock.calls[0]?.[1].headers).toEqual({ accept: 'application/json' });
  });

  test('delete sends a DELETE request and resolves without reading a body', async () => {
    const fetch = respondWith(new Response(null, { status: 204 }));
    const client = createApiClient({ getBaseUrl: () => '', fetch, getToken: async () => 'abc' });

    await expect(client.delete('/api/me/locations/7')).resolves.toBeUndefined();
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({ method: 'DELETE' });
  });

  test('delete rejects with an ApiError on a non-2xx response', async () => {
    const client = createApiClient({ getBaseUrl: () => '', fetch: respondWith(new Response('gone', { status: 404 })) });

    await expect(client.delete('/api/me/locations/7')).rejects.toMatchObject({ status: 404, method: 'DELETE' });
  });
});
