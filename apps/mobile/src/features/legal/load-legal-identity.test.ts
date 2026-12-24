import { describe, expect, it } from 'vitest';
import { loadLegalIdentity, parseLegalIdentity } from './load-legal-identity.ts';

describe('parseLegalIdentity', () => {
  it('reads the values configured by the server and drops the blank ones', () => {
    const body = { service: 'zenith', legal: { publisherName: ' Star Club ', director: '  ' } };

    expect(parseLegalIdentity(body)).toEqual({ publisherName: 'Star Club' });
  });

  it('gives an empty identity for a server that publishes none', () => {
    expect(parseLegalIdentity({ service: 'zenith', apiVersion: 1 })).toEqual({});
  });

  it('refuses an answer whose identity is not an object', () => {
    expect(() => parseLegalIdentity({ legal: 'Star Club' })).toThrow('expected object');
  });
});

describe('loadLegalIdentity', () => {
  it('asks the connected server for its instance description', async () => {
    const asked: string[] = [];
    const api = {
      get: async <T>(path: string, parse: (data: unknown) => T) => {
        asked.push(path);
        return parse({ legal: { hostName: 'Home server' } });
      },
    };

    expect(await loadLegalIdentity(api)).toEqual({ hostName: 'Home server' });
    expect(asked).toEqual(['/api/instance']);
  });
});
