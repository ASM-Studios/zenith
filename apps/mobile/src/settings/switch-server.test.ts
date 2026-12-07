import { describe, expect, it } from 'vitest';
import type { InstanceCheck } from './instance-check.ts';
import { switchServer } from './switch-server.ts';

const defaultUrl = 'http://localhost:8080';

function setup({
  signOut = async () => undefined,
  check = { status: 'ok' },
}: { signOut?: () => Promise<void>; check?: InstanceCheck } = {}) {
  const calls: string[] = [];
  return {
    calls,
    input: {
      current: 'https://current.example',
      defaultUrl,
      check: async (url: string) => {
        calls.push(`check ${url}`);
        return check;
      },
      signOut: async () => {
        calls.push('signOut');
        await signOut();
      },
      commit: async (url: string) => {
        calls.push(`commit ${url}`);
      },
    },
  };
}

describe('switchServer', () => {
  it('checks the new server, then signs out from the old one before committing the new one', async () => {
    const { calls, input } = setup();
    const result = await switchServer({ ...input, text: ' https://zenith.example/ ' });
    expect(result).toEqual({ status: 'switched', url: 'https://zenith.example' });
    expect(calls).toEqual(['check https://zenith.example', 'signOut', 'commit https://zenith.example']);
  });

  it('still switches when the old server cannot be reached to sign out', async () => {
    const { calls, input } = setup({
      signOut: async () => {
        throw new Error('offline');
      },
    });
    const result = await switchServer({ ...input, text: 'https://zenith.example' });
    expect(result.status).toBe('switched');
    expect(calls).toEqual(['check https://zenith.example', 'signOut', 'commit https://zenith.example']);
  });

  it('refuses a server that fails the check and keeps the session on the current one', async () => {
    const { calls, input } = setup({ check: { status: 'unreachable' } });
    const result = await switchServer({ ...input, text: 'https://typo.example' });
    expect(result).toEqual({ status: 'refused', check: { status: 'unreachable' } });
    expect(calls).toEqual(['check https://typo.example']);
  });

  it('returns to the default server without checking it, so the fallback is never blocked', async () => {
    const { calls, input } = setup({ check: { status: 'unreachable' } });
    const result = await switchServer({ ...input, text: defaultUrl });
    expect(result).toEqual({ status: 'switched', url: defaultUrl });
    expect(calls).toEqual(['signOut', `commit ${defaultUrl}`]);
  });

  it('changes nothing for an address that is not a server origin', async () => {
    const { calls, input } = setup();
    expect(await switchServer({ ...input, text: 'zenith.example/app' })).toEqual({ status: 'invalid' });
    expect(calls).toEqual([]);
  });

  it('keeps the session when the server stays the same', async () => {
    const { calls, input } = setup();
    expect(await switchServer({ ...input, text: 'https://current.example/' })).toEqual({ status: 'unchanged' });
    expect(calls).toEqual([]);
  });
});
