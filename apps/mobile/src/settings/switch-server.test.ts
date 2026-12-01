import { describe, expect, it } from 'vitest';
import { switchServer } from './switch-server.ts';

function setup(signOut: () => Promise<void> = async () => undefined) {
  const calls: string[] = [];
  return {
    calls,
    input: {
      current: 'http://localhost:8080',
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
  it('signs out from the old server before committing the new one', async () => {
    const { calls, input } = setup();
    const result = await switchServer({ ...input, text: ' https://zenith.example/ ' });
    expect(result).toEqual({ status: 'switched', url: 'https://zenith.example' });
    expect(calls).toEqual(['signOut', 'commit https://zenith.example']);
  });

  it('still switches when the old server cannot be reached to sign out', async () => {
    const { calls, input } = setup(async () => {
      throw new Error('offline');
    });
    const result = await switchServer({ ...input, text: 'https://zenith.example' });
    expect(result.status).toBe('switched');
    expect(calls).toEqual(['signOut', 'commit https://zenith.example']);
  });

  it('changes nothing for an address that is not a server origin', async () => {
    const { calls, input } = setup();
    expect(await switchServer({ ...input, text: 'zenith.example/app' })).toEqual({ status: 'invalid' });
    expect(calls).toEqual([]);
  });

  it('keeps the session when the server stays the same', async () => {
    const { calls, input } = setup();
    expect(await switchServer({ ...input, text: 'http://localhost:8080/' })).toEqual({ status: 'unchanged' });
    expect(calls).toEqual([]);
  });
});
