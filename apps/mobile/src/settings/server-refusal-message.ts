import { zenithApiContractVersion } from '@zenith/core';
import type { RefusedCheck } from './instance-check.ts';

const messages: Record<Exclude<RefusedCheck['status'], 'incompatible'>, string> = {
  unreachable: 'Could not reach this server. Check the address and your connection.',
  outdated: 'This Zenith server is too old for this app. Ask its owner to update it.',
  'not-zenith': 'This address does not answer as a Zenith server.',
};

export function serverRefusalMessage(check: RefusedCheck): string {
  if (check.status === 'incompatible') {
    return `This server uses API version ${check.apiVersion} and this app needs version ${zenithApiContractVersion}. Update the server or the app.`;
  }
  return messages[check.status];
}
