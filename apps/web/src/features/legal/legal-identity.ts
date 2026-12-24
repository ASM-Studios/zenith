import { LegalIdentitySchema, type LegalIdentity } from '@zenith/core';

export function legalIdentity(): LegalIdentity {
  const env = import.meta.env;
  return LegalIdentitySchema.parse({
    publisherName: env.VITE_LEGAL_PUBLISHER_NAME,
    publisherStatus: env.VITE_LEGAL_PUBLISHER_STATUS,
    publisherAddress: env.VITE_LEGAL_PUBLISHER_ADDRESS,
    director: env.VITE_LEGAL_DIRECTOR,
    contactEmail: env.VITE_LEGAL_CONTACT_EMAIL,
    hostName: env.VITE_LEGAL_HOST_NAME,
    hostAddress: env.VITE_LEGAL_HOST_ADDRESS,
  });
}
