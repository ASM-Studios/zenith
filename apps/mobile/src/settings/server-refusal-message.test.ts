import { zenithApiContractVersion } from '@zenith/core';
import { describe, expect, it } from 'vitest';
import { serverRefusalMessage } from './server-refusal-message.ts';

describe('serverRefusalMessage', () => {
  it.each([
    ['unreachable', 'Could not reach this server'],
    ['outdated', 'too old for this app'],
    ['not-zenith', 'does not answer as a Zenith server'],
  ] as const)('explains a %s server', (status, expected) => {
    expect(serverRefusalMessage({ status })).toContain(expected);
  });

  it('names the version the server serves and the version the app needs', () => {
    expect(serverRefusalMessage({ status: 'incompatible', apiVersion: 7 })).toContain(
      `API version 7 and this app needs version ${zenithApiContractVersion}`,
    );
  });
});
