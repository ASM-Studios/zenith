import { LegalIdentitySchema, type LegalIdentity } from '@zenith/core';
import type { ApiClient } from '../../api/client.ts';

export function parseLegalIdentity(body: unknown): LegalIdentity {
  const legal = typeof body === 'object' && body !== null && 'legal' in body ? body.legal : {};
  return LegalIdentitySchema.parse(legal);
}

export function loadLegalIdentity(api: Pick<ApiClient, 'get'>): Promise<LegalIdentity> {
  return api.get('/api/instance', parseLegalIdentity);
}
