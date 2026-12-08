import { zenithApiContractVersion } from '@zenith/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Fetch } from '../api/client.ts';
import { checkInstance } from './instance-check.ts';

const origin = 'https://zenith.example';

const zenithAnswer = (apiVersion: unknown = zenithApiContractVersion) =>
  Response.json({ service: 'zenith', apiVersion });

const notFound = () => new Response('Not Found', { status: 404 });

function answering(respond: (target: string) => Response) {
  return vi.fn<Fetch>(async (target) => respond(target));
}

function hangingUntilAborted(): Fetch {
  return (_target, init) =>
    new Promise<Response>((_resolve, reject) => {
      init.signal?.addEventListener('abort', () => reject(new Error('aborted')));
    });
}

describe('checkInstance', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('accepts a Zenith server that serves the same API contract version', async () => {
    expect(await checkInstance(origin, { fetch: answering(() => zenithAnswer()) })).toEqual({ status: 'ok' });
  });

  it('probes /api/instance on the origin without credentials or an authorization header', async () => {
    const fetch = answering(() => zenithAnswer());
    await checkInstance(origin, { fetch });
    const init = fetch.mock.calls[0]?.[1];
    expect(fetch.mock.calls[0]?.[0]).toBe('https://zenith.example/api/instance');
    expect(init?.headers).toEqual({ accept: 'application/json' });
    expect(init?.credentials).toBeUndefined();
  });

  it('reports an unreachable server when the request fails', async () => {
    const fetch = vi.fn<Fetch>(async () => {
      throw new TypeError('Network request failed');
    });
    expect(await checkInstance(origin, { fetch })).toEqual({ status: 'unreachable' });
  });

  it('reports an unreachable server that does not answer before the timeout', async () => {
    vi.useFakeTimers();
    const result = checkInstance(origin, { fetch: hangingUntilAborted(), timeoutMs: 1000 });
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toEqual({ status: 'unreachable' });
  });

  it('bounds the /ping fallback by the same deadline as the first probe', async () => {
    vi.useFakeTimers();
    const hanging = hangingUntilAborted();
    const fetch: Fetch = async (target, init) => (target.endsWith('/ping') ? hanging(target, init) : notFound());
    const result = checkInstance(origin, { fetch, timeoutMs: 1000 });
    await vi.advanceTimersByTimeAsync(1000);
    expect(await result).toEqual({ status: 'not-zenith' });
  });

  it('reports an outdated Zenith server that has no /api/instance but answers pong on /ping', async () => {
    const fetch = answering((target) => (target.endsWith('/ping') ? new Response('pong\n') : notFound()));
    expect(await checkInstance(origin, { fetch })).toEqual({ status: 'outdated' });
  });

  it.each([
    ['a 404 without pong', notFound],
    ['a server error', () => new Response('Internal Server Error', { status: 500 })],
    ['an HTML page', () => new Response('<!DOCTYPE html><html></html>', { headers: { 'content-type': 'text/html' } })],
    ['another service', () => Response.json({ service: 'other', apiVersion: zenithApiContractVersion })],
    ['a Zenith answer without a numeric API version', () => zenithAnswer('1')],
  ])('reports %s as not Zenith', async (_name, respond) => {
    expect(await checkInstance(origin, { fetch: answering(respond) })).toEqual({ status: 'not-zenith' });
  });

  it('reports an incompatible server with the API version it serves', async () => {
    const apiVersion = zenithApiContractVersion + 1;
    expect(await checkInstance(origin, { fetch: answering(() => zenithAnswer(apiVersion)) })).toEqual({
      status: 'incompatible',
      apiVersion,
    });
  });
});
